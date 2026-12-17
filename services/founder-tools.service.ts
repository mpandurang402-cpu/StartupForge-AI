import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/firebase-config";
import { normalizeScoreForStorage } from "@/src/lib/utils/score";

export interface FounderTask {
  id: string;
  projectId: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  completed: boolean;
  createdAt: Date;
}

export interface PlanVersion {
  id: string;
  projectId: string;
  userId: string;
  title: string;
  snapshot: Record<string, unknown>;
  createdAt: Date;
}

export async function getFounderTasks(projectId: string, userId: string): Promise<FounderTask[]> {
  const snapshot = await getDocs(query(collection(db, "projectTasks"), where("userId", "==", userId)));
  return snapshot.docs
    .filter((item) => item.data().userId === userId && item.data().projectId === projectId)
    .map((item) => {
      const data = item.data();
      return {
        id: item.id,
        projectId,
        userId,
        title: String(data.title ?? ""),
        description: String(data.description ?? ""),
        category: String(data.category ?? "Founder task"),
        completed: Boolean(data.completed),
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
      };
    })
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export async function addFounderTask(input: Omit<FounderTask, "id" | "createdAt" | "completed">): Promise<string> {
  const ref = await addDoc(collection(db, "projectTasks"), {
    ...input,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateFounderTask(taskId: string, userId: string, completed: boolean): Promise<void> {
  const ref = doc(db, "projectTasks", taskId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) throw new Error("Founder task not found");
  if (snapshot.data().userId !== userId) throw new Error("You do not own this task");
  await updateDoc(ref, { completed, updatedAt: serverTimestamp() });
}

export async function seedFounderTasks(
  projectId: string,
  userId: string,
  taskGroups: Array<{ category: string; tasks: string[] }>
): Promise<void> {
  const existing = await getFounderTasks(projectId, userId);
  if (existing.length) return;
  const uniqueTasks = new Set<string>();
  const tasks = taskGroups.flatMap((group) => group.tasks.map((title) => ({ ...group, title })))
    .filter((item) => {
      const normalized = item.title.trim().toLowerCase();
      if (!normalized || uniqueTasks.has(normalized)) return false;
      uniqueTasks.add(normalized);
      return true;
    });
  for (const task of tasks.slice(0, 30)) {
    await addFounderTask({ projectId, userId, title: task.title, description: "Generated from your founder playbook. Add an owner or due date as you plan the work.", category: task.category });
  }
}

export async function getPlanVersions(projectId: string, userId: string): Promise<PlanVersion[]> {
  const snapshot = await getDocs(query(collection(db, "projectPlanVersions"), where("userId", "==", userId)));
  return snapshot.docs
    .filter((item) => item.data().userId === userId && item.data().projectId === projectId)
    .map((item) => {
      const data = item.data();
      return {
        id: item.id,
        projectId,
        userId,
        title: String(data.title ?? "Founder plan snapshot"),
        snapshot: (data.snapshot ?? {}) as Record<string, unknown>,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
      };
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function savePlanVersion(
  projectId: string,
  userId: string,
  title: string,
  snapshot: Record<string, unknown>
): Promise<string> {
  const projectRef = doc(db, "projects", projectId);
  const project = await getDoc(projectRef);
  if (!project.exists() || project.data().userId !== userId) throw new Error("Project not found or access denied");
  const ref = await addDoc(collection(db, "projectPlanVersions"), {
    projectId,
    userId,
    title,
    snapshot,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function restorePlanVersion(version: PlanVersion, userId: string): Promise<void> {
  if (version.userId !== userId) throw new Error("You do not own this plan version");
  const projectRef = doc(db, "projects", version.projectId);
  const projectSnapshot = await getDoc(projectRef);
  if (!projectSnapshot.exists() || projectSnapshot.data().userId !== userId) throw new Error("Project not found or access denied");
  const reportQuery = await getDocs(query(collection(db, "projectReports"), where("projectId", "==", version.projectId)));
  const report = reportQuery.docs.find((item) => item.data().userId === userId);
  if (!report) throw new Error("Project report not found");
  await updateDoc(report.ref, {
    businessPlan: version.snapshot.businessPlan ?? null,
    founderSynthesis: version.snapshot.founderSynthesis ?? null,
    validation: version.snapshot.validation ?? null,
    reportReview: version.snapshot.reportReview ?? null,
    research: version.snapshot.research ?? null,
    prd: version.snapshot.prd ?? null,
    architecture: version.snapshot.architecture ?? null,
    codePlan: version.snapshot.codePlan ?? null,
    roadmap: version.snapshot.roadmap ?? null,
    database: version.snapshot.database ?? null,
    apiDesign: version.snapshot.apiDesign ?? null,
    liveMarketResearch: version.snapshot.liveMarketResearch ?? null,
    updatedAt: serverTimestamp(),
  });
  const restoredScore = (version.snapshot.validation as Record<string, unknown> | undefined)?.overallStartupScore ?? 0;
  // Saved snapshots can predate the current 0–100 storage convention. Normalize
  // old 0–1 and 0–10 values before updating the project summary score.
  await updateDoc(projectRef, { startupScore: normalizeScoreForStorage(restoredScore), updatedAt: serverTimestamp() });
}

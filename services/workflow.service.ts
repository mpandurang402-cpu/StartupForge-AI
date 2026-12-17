import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  addDoc,
} from "firebase/firestore";
import { db } from "@/firebase/firebase-config";
import type {
  ArchitectureOutput,
  CodePlanOutput,
  ProductPlanOutput,
  ResearchOutput,
  ValidationOutput,
  WorkflowStateSnapshot,
} from "@/src/lib/types/workflow";

export interface PersistedWorkflowBundle {
  research: ResearchOutput | null;
  productPlan: ProductPlanOutput | null;
  validation: ValidationOutput | null;
  architecture: ArchitectureOutput | null;
  codePlan: CodePlanOutput | null;
  metadata: WorkflowStateSnapshot["metadata"];
}

async function getProjectReportRef(projectId: string) {
  const reportsQuery = query(collection(db, "projectReports"), where("projectId", "==", projectId));
  const snapshot = await getDocs(reportsQuery);

  if (snapshot.empty) {
    throw new Error("Project report not found");
  }

  return snapshot.docs[0].ref;
}

export async function persistGeneratedWorkflow(projectId: string, userId: string, workflow: PersistedWorkflowBundle) {
  const reportRef = await getProjectReportRef(projectId);

  await updateDoc(reportRef, {
    userId,
    research: workflow.research,
    validation: workflow.validation,
    prd: workflow.productPlan,
    architecture: workflow.architecture,
    roadmap: workflow.codePlan?.developmentRoadmap ?? [],
    database: workflow.architecture?.databaseDesign ?? [],
    apiDesign: workflow.architecture?.apiDesign ?? [],
    codePlan: workflow.codePlan,
    updatedAt: serverTimestamp(),
  });

  await updateDoc(doc(db, "projects", projectId), {
    status: "completed",
    startupScore: workflow.validation?.overallStartupScore ?? 0,
    updatedAt: serverTimestamp(),
  });
}

export async function saveProjectChatMessage(
  projectId: string,
  userId: string,
  role: "user" | "assistant" | "system",
  content: string
) {
  await addDoc(collection(db, "projectChats"), {
    projectId,
    userId,
    role,
    content,
    createdAt: serverTimestamp(),
  });
}

export async function loadProjectChatMessages(projectId: string, userId: string) {
  const chatsQuery = query(
    collection(db, "projectChats"),
    where("projectId", "==", projectId),
    where("userId", "==", userId),
  );
  const snapshot = await getDocs(chatsQuery);

  return snapshot.docs
    .map(
      (chat) =>
        ({
          id: chat.id,
          ...(chat.data() as {
            userId?: string;
            role: "user" | "assistant" | "system";
            content: string;
            createdAt?: { toMillis?: () => number };
          }),
        }) as {
          id: string;
          userId?: string;
          role: "user" | "assistant" | "system";
          content: string;
          createdAt?: { toMillis?: () => number };
        }
    )
    .filter((chat) => !chat.userId || chat.userId === userId)
    .sort((left, right) => {
      const leftTime = left.createdAt?.toMillis?.() ?? 0;
      const rightTime = right.createdAt?.toMillis?.() ?? 0;
      return leftTime - rightTime;
    });
}

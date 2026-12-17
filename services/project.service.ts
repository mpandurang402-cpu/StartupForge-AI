import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebase/firebase-config";
import {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectReport,
} from "@/types/project";

/**
 * Convert Firestore data to Project type
 */
function convertToProject(id: string, data: any): Project {
  return {
    projectId: id,
    userId: data.userId,
    title: data.title,
    idea: data.idea,
    industry: data.industry,
    targetAudience: data.targetAudience,
    businessModel: data.businessModel || "", country: data.country || "India", city: data.city || "", budget: data.budget || "",
    status: data.status,
    startupScore: data.startupScore || 0,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
    isArchived: data.isArchived || false,
  };
}

/**
 * Create a new project
 */
export async function createProject(
  userId: string,
  input: CreateProjectInput
): Promise<string> {
  const projectRef = await addDoc(collection(db, "projects"), {
    userId,
    title: input.title,
    idea: input.idea,
    industry: input.industry,
    targetAudience: input.targetAudience,
    businessModel: input.businessModel || "", country: input.country || "India", city: input.city || "", budget: input.budget || "",
    status: "draft",
    startupScore: 0,
    isArchived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Create empty project report
  await addDoc(collection(db, "projectReports"), {
    projectId: projectRef.id,
    userId,
    research: null,
    validation: null,
    prd: null,
    architecture: null,
    roadmap: null,
    database: null,
    apiDesign: null,
    codePlan: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return projectRef.id;
}

/**
 * Get a single project by ID
 */
export async function getProject(
  projectId: string,
  userId: string
): Promise<Project | null> {
  console.log(`[getProject] Fetching project:`, { projectId, userId });
  
  const projectRef = doc(db, "projects", projectId);
  const projectDoc = await getDoc(projectRef);

  console.log(`[getProject] Document exists:`, projectDoc.exists());

  if (!projectDoc.exists()) {
    console.log(`[getProject] Project not found`);
    return null;
  }

  const data = projectDoc.data();
  console.log(`[getProject] Project data userId:`, data.userId);
  console.log(`[getProject] Current userId:`, userId);
  console.log(`[getProject] UIDs match:`, data.userId === userId);

  // Verify user owns this project
  if (data.userId !== userId) {
    console.error(`[getProject] Unauthorized! Project userId (${data.userId}) !== current userId (${userId})`);
    throw new Error("Unauthorized: You don't have access to this project");
  }

  console.log(`[getProject] Access granted, returning project`);
  return convertToProject(projectDoc.id, data);
}

/**
 * Get all projects for a user
 */
export async function getUserProjects(userId: string): Promise<Project[]> {
  const q = query(
    collection(db, "projects"),
    where("userId", "==", userId)
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map((doc) => convertToProject(doc.id, doc.data()))
    .filter((project) => !project.isArchived)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

/**
 * Get archived projects for a user
 */
export async function getArchivedProjects(userId: string): Promise<Project[]> {
  const q = query(
    collection(db, "projects"),
    where("userId", "==", userId)
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map((doc) => convertToProject(doc.id, doc.data()))
    .filter((project) => project.isArchived)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

/**
 * Update a project
 */
export async function updateProject(
  projectId: string,
  userId: string,
  updates: UpdateProjectInput
): Promise<void> {
  const projectRef = doc(db, "projects", projectId);
  
  // Verify project exists and user owns it
  const projectDoc = await getDoc(projectRef);
  if (!projectDoc.exists()) {
    throw new Error("Project not found");
  }
  
  if (projectDoc.data().userId !== userId) {
    throw new Error("Unauthorized: You don't have access to this project");
  }

  await updateDoc(projectRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a project (hard delete)
 */
export async function deleteProject(
  projectId: string,
  userId: string
): Promise<void> {
  const projectRef = doc(db, "projects", projectId);
  
  // Verify project exists and user owns it
  const projectDoc = await getDoc(projectRef);
  if (!projectDoc.exists()) {
    throw new Error("Project not found");
  }
  
  if (projectDoc.data().userId !== userId) {
    throw new Error("Unauthorized: You don't have access to this project");
  }

  // Delete project report
  const reportsQuery = query(
    collection(db, "projectReports"),
    where("projectId", "==", projectId)
  );
  const reportsSnapshot = await getDocs(reportsQuery);
  const deletePromises = reportsSnapshot.docs.map(doc => deleteDoc(doc.ref));

  // Delete project chats
  const chatsQuery = query(
    collection(db, "projectChats"),
    where("projectId", "==", projectId)
  );
  const chatsSnapshot = await getDocs(chatsQuery);
  deletePromises.push(...chatsSnapshot.docs.map(doc => deleteDoc(doc.ref)));

  // Delete all related documents
  await Promise.all(deletePromises);

  // Finally delete the project
  await deleteDoc(projectRef);
}

/**
 * Archive a project (soft delete)
 */
export async function archiveProject(
  projectId: string,
  userId: string
): Promise<void> {
  await updateProject(projectId, userId, { isArchived: true });
}

/**
 * Restore an archived project
 */
export async function restoreProject(
  projectId: string,
  userId: string
): Promise<void> {
  await updateProject(projectId, userId, { isArchived: false });
}

/**
 * Duplicate a project
 */
export async function duplicateProject(
  projectId: string,
  userId: string
): Promise<string> {
  // Get original project
  const originalProject = await getProject(projectId, userId);
  
  if (!originalProject) {
    throw new Error("Project not found");
  }

  // Create new project with copied data
  const newProjectId = await createProject(userId, {
    title: `${originalProject.title} (Copy)`,
    idea: originalProject.idea,
    industry: originalProject.industry,
    targetAudience: originalProject.targetAudience,
  });

  // Get original project report
  const reportsQuery = query(
    collection(db, "projectReports"),
    where("projectId", "==", projectId)
  );
  const reportsSnapshot = await getDocs(reportsQuery);

  if (!reportsSnapshot.empty) {
    const originalReport = reportsSnapshot.docs[0].data();
    
    // Copy project report
    await addDoc(collection(db, "projectReports"), {
      projectId: newProjectId,
      userId,
      research: originalReport.research,
      validation: originalReport.validation,
      prd: originalReport.prd,
      architecture: originalReport.architecture,
      roadmap: originalReport.roadmap,
      database: originalReport.database,
      apiDesign: originalReport.apiDesign,
      codePlan: originalReport.codePlan,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  return newProjectId;
}

/**
 * Get project report
 */
export async function getProjectReport(
  projectId: string,
  userId: string
): Promise<ProjectReport | null> {
  const q = query(
    collection(db, "projectReports"),
    where("projectId", "==", projectId)
  );

  const querySnapshot = await getDocs(q);
  const doc = querySnapshot.docs.find((candidate) => candidate.data().userId === userId);
  
  if (!doc) {
    return null;
  }

  const data = doc.data();

  return {
    reportId: doc.id,
    projectId: data.projectId,
    userId: data.userId,
    research: data.research,
    validation: data.validation,
    prd: data.prd,
    architecture: data.architecture,
    roadmap: data.roadmap,
    database: data.database,
    apiDesign: data.apiDesign,
    codePlan: data.codePlan,
    businessPlan: data.businessPlan,
    founderSynthesis: data.founderSynthesis,
    reportReview: data.reportReview,
    liveMarketResearch: data.liveMarketResearch,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
  };
}

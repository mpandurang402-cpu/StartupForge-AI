import {
  FieldValue,
} from "firebase-admin/firestore";
import { getAdminFirestore } from "@/src/lib/firebase/admin";
import type {
  ArchitectureOutput,
  BusinessPlanOutput,
  CodePlanOutput,
  ProductPlanOutput,
  ResearchOutput,
  ValidationOutput,
  FounderSynthesisOutput,
  ReportReviewOutput,
  WorkflowMetadata,
  WorkflowStateSnapshot,
} from "@/src/lib/types/workflow";

async function upsertCollectionByProjectId(
  collectionName: string,
  projectId: string,
  userId: string,
  payload: Record<string, unknown>
): Promise<void> {
  const db = getAdminFirestore();
  const collectionRef = db.collection(collectionName);
  const matches = await collectionRef.where("projectId", "==", projectId).limit(10).get();
  const existingDoc = matches.docs.find((doc) => doc.data().userId === userId);

  const data = {
    projectId,
    userId,
    ...payload,
    updatedAt: FieldValue.serverTimestamp(),
  };

  console.log(`[Firestore] Upserting ${collectionName} for project ${projectId}`, {
    exists: Boolean(existingDoc),
    payloadKeys: Object.keys(payload),
  });

  if (!existingDoc) {
    const docRef = await collectionRef.add({
      ...data,
      createdAt: FieldValue.serverTimestamp(),
    });
    console.log(`[Firestore] Created new document in ${collectionName}: ${docRef.id}`);
    return;
  }

  await existingDoc.ref.set(data, { merge: true });
  console.log(`[Firestore] Updated existing document in ${collectionName}: ${existingDoc.id}`);
}

export async function loadWorkflowProject(projectId: string, userId: string) {
  const db = getAdminFirestore();
  const projectRef = db.doc(`projects/${projectId}`);
  const projectSnap = await projectRef.get();

  if (!projectSnap.exists) {
    throw new Error(`Project not found: ${projectId}`);
  }

  const projectData = projectSnap.data() ?? {};
  if (projectData.userId !== userId) {
    throw new Error("You do not have access to this project.");
  }

  // Query by project then filter by owner in memory to avoid requiring a new
  // composite index and to avoid accidentally loading another user's report.
  const reportSnap = await db.collection("projectReports").where("projectId", "==", projectId).limit(10).get();
  const ownedReport = reportSnap.docs.find((doc) => doc.data().userId === userId);

  return {
    project: { id: projectSnap.id, ...projectData },
    report: ownedReport?.data() ?? null,
  };
}

export async function setWorkflowProjectStatus(
  projectId: string,
  status: string,
  extra?: Record<string, unknown>
): Promise<void> {
  const db = getAdminFirestore();
  
  console.log(`[Firestore] Setting project status: ${projectId} -> ${status}`, extra);

  await db.doc(`projects/${projectId}`).set(
    {
      status,
      ...extra,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

export async function persistResearchOutput(
  projectId: string,
  userId: string,
  research: ResearchOutput
): Promise<void> {
  console.log(`[Firestore] Persisting research output for project ${projectId}`);
  
  await upsertCollectionByProjectId("projectReports", projectId, userId, { research });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    research,
    workflowStatus: "research_completed",
  });
}

export async function persistBusinessPlanOutput(projectId: string, userId: string, businessPlan: BusinessPlanOutput): Promise<void> {
  await upsertCollectionByProjectId("projectReports", projectId, userId, { businessPlan });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, { businessPlan });
}

export async function persistProductOutput(
  projectId: string,
  userId: string,
  productPlan: ProductPlanOutput
): Promise<void> {
  console.log(`[Firestore] Persisting product plan for project ${projectId}`);
  
  await upsertCollectionByProjectId("projectReports", projectId, userId, { prd: productPlan });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    productPlan,
    workflowStatus: "product_completed",
  });
}

export async function persistValidationOutput(
  projectId: string,
  userId: string,
  validation: ValidationOutput
): Promise<void> {
  console.log(`[Firestore] Persisting validation for project ${projectId}`);
  
  await upsertCollectionByProjectId("projectReports", projectId, userId, { validation });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    validation,
    workflowStatus: "validation_completed",
  });
}

export async function persistArchitectureOutput(
  projectId: string,
  userId: string,
  architecture: ArchitectureOutput
): Promise<void> {
  console.log(`[Firestore] Persisting architecture for project ${projectId}`);
  
  await upsertCollectionByProjectId("projectReports", projectId, userId, { 
    architecture,
    database: architecture.databaseDesign || [],
    apiDesign: architecture.apiDesign || [],
  });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    architecture,
    workflowStatus: "architecture_completed",
  });
}

export async function persistCodePlanOutput(
  projectId: string,
  userId: string,
  codePlan: CodePlanOutput
): Promise<void> {
  console.log(`[Firestore] Persisting code plan for project ${projectId}`);
  
  await upsertCollectionByProjectId("projectReports", projectId, userId, { 
    codePlan,
    roadmap: codePlan.developmentRoadmap || [],
  });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    codePlan,
    workflowStatus: "code_completed",
  });
}


export async function persistSynthesisOutput(
  projectId: string,
  userId: string,
  founderSynthesis: FounderSynthesisOutput,
  reportReview: ReportReviewOutput
): Promise<void> {
  await upsertCollectionByProjectId("projectReports", projectId, userId, {
    founderSynthesis,
    reportReview,
  });
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    founderSynthesis,
    reportReview,
    workflowStatus: "synthesis_completed",
  });
}

export async function persistWorkflowSnapshot(snapshot: WorkflowStateSnapshot): Promise<void> {
  console.log(`[Firestore] Persisting workflow snapshot`, {
    executionId: snapshot.metadata.executionId,
    status: snapshot.metadata.status,
    projectId: snapshot.projectId,
  });

  const db = getAdminFirestore();
  await db.doc(`workflowRuns/${snapshot.metadata.executionId}`).set(
    {
      ...snapshot,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

export async function persistWorkflowMetadata(
  projectId: string,
  userId: string,
  metadata: WorkflowMetadata
): Promise<void> {
  await upsertCollectionByProjectId("projectWorkflowArtifacts", projectId, userId, {
    metadata,
  });
}

export async function saveProjectMemory(
  projectId: string,
  userId: string,
  memory: Record<string, unknown>
): Promise<void> {
  await upsertCollectionByProjectId("projectMemory", projectId, userId, memory);
}

export async function saveChatMessage(
  projectId: string,
  userId: string,
  role: "user" | "assistant" | "system",
  content: string
): Promise<void> {
  const db = getAdminFirestore();
  await db.collection("projectChats").add({
    projectId,
    userId,
    role,
    content,
    createdAt: FieldValue.serverTimestamp(),
  });
}

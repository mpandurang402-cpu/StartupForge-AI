import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/src/lib/firebase/admin";

export interface WorkflowLogEntry {
  projectId: string;
  userId: string;
  executionId: string;
  agent: string;
  event: "started" | "finished" | "failed";
  durationMs?: number;
  usage?: { inputTokens: number; outputTokens: number; totalTokens: number };
  error?: string;
  metadata?: Record<string, unknown>;
}

export async function writeWorkflowLog(entry: WorkflowLogEntry): Promise<void> {
  console.log(`[WorkflowLog] ${entry.agent} - ${entry.event}`, {
    projectId: entry.projectId,
    executionId: entry.executionId,
    durationMs: entry.durationMs,
    error: entry.error,
  });

  const db = getAdminFirestore();

  await db.collection("workflowLogs").add({
    ...entry,
    createdAt: FieldValue.serverTimestamp(),
  });
}

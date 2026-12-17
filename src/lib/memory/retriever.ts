import { getAdminFirestore } from "@/src/lib/firebase/admin";
import type { ChatContextBundle } from "@/src/lib/types/workflow";

function toMillis(value: { toMillis?: () => number; toDate?: () => Date } | Date | undefined): number {
  if (!value) {
    return 0;
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value.toMillis === "function") {
    return value.toMillis();
  }

  if (typeof value.toDate === "function") {
    return value.toDate().getTime();
  }

  return 0;
}

function toIsoString(value: { toDate?: () => Date } | Date | undefined): string {
  if (!value) {
    return new Date().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }

  return new Date().toISOString();
}

export async function loadProjectMemory(projectId: string, userId: string) {
  const db = getAdminFirestore();

  const [memorySnap, chatsSnap, reportSnap, projectSnap] = await Promise.all([
    db.collection("projectMemory").where("projectId", "==", projectId).limit(1).get(),
    db.collection("projectChats").where("projectId", "==", projectId).get(),
    db.collection("projectReports").where("projectId", "==", projectId).limit(1).get(),
    db.doc(`projects/${projectId}`).get(),
  ]);

  const memory = memorySnap.empty ? null : memorySnap.docs[0].data();
  const report = reportSnap.empty ? null : reportSnap.docs[0].data();
  const history = chatsSnap.docs
    .map(
      (chat) =>
        chat.data() as {
          userId?: string;
          role: "user" | "assistant" | "system";
          content: string;
          createdAt?: { toMillis?: () => number; toDate?: () => Date } | Date;
        }
    )
    .filter((chat) => !chat.userId || chat.userId === userId)
    .sort((left, right) => {
      const leftTime = toMillis(left.createdAt);
      const rightTime = toMillis(right.createdAt);
      return leftTime - rightTime;
    })
    .map((chat) => ({
      role: chat.role,
      content: chat.content,
      createdAt: toIsoString(chat.createdAt),
    }));

  return {
    memory,
    report,
    history,
    project: projectSnap.exists ? projectSnap.data() : null,
  };
}

export function buildChatContext(bundle: ChatContextBundle) {
  return {
    projectId: bundle.projectId,
    userId: bundle.userId,
    idea: bundle.idea,
    research: bundle.research ?? null,
    productPlan: bundle.productPlan ?? null,
    validation: bundle.validation ?? null,
    architecture: bundle.architecture ?? null,
    codePlan: bundle.codePlan ?? null,
    history: bundle.history,
    route: bundle.route,
  };
}

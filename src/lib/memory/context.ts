import type { ChatContextBundle } from "@/src/lib/types/workflow";

export function buildProjectContext(bundle: ChatContextBundle): string {
  return JSON.stringify(
    {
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
    },
    null,
    2
  );
}

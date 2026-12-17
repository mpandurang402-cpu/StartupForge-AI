import { codePlanningPrompt } from "@/src/lib/prompts/code.prompt";
import {
  CodePlanSchema,
  type CodeAgentInput,
  type CodePlanOutput,
  type WorkflowAgentResult,
} from "@/src/lib/types/workflow";
import { runStructuredPrompt } from "@/src/lib/openai/client";

export async function runCodePlanningAgent(
  input: CodeAgentInput
): Promise<WorkflowAgentResult<CodePlanOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "code_plan",
    temperature: 0.2,
    schema: CodePlanSchema,
    systemPrompt: codePlanningPrompt,
    userPrompt: JSON.stringify(
      {
        projectId: input.projectId,
        userId: input.userId,
        idea: input.idea,
        industry: input.industry ?? "",
        targetAudience: input.targetAudience ?? "",
        businessModel: input.businessModel ?? "",
        country: input.country ?? "India",
        city: input.city ?? "",
        budget: input.budget ?? "",
        research: input.research ?? null,
        productPlan: input.productPlan ?? null,
        validation: input.validation ?? null,
        architecture: input.architecture ?? null,
      },
      null,
      2
    ),
  });

  return { data, usage };
}

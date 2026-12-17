import { productManagerPrompt } from "@/src/lib/prompts/pm.prompt";
import {
  ProductPlanSchema,
  type ProductAgentInput,
  type ProductPlanOutput,
  type WorkflowAgentResult,
} from "@/src/lib/types/workflow";
import { runStructuredPrompt } from "@/src/lib/openai/client";

export async function runProductManagerAgent(
  input: ProductAgentInput
): Promise<WorkflowAgentResult<ProductPlanOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "product_plan",
    temperature: 0.65,
    schema: ProductPlanSchema,
    systemPrompt: productManagerPrompt,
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
        memory: input.memory ?? null,
      },
      null,
      2
    ),
  });

  return { data, usage };
}

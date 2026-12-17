import { businessPlanPrompt } from "@/src/lib/prompts/business-plan.prompt";
import { BusinessPlanSchema, type BusinessPlanAgentInput, type BusinessPlanOutput, type WorkflowAgentResult } from "@/src/lib/types/workflow";
import { runStructuredPrompt } from "@/src/lib/openai/client";

export async function runBusinessPlanAgent(input: BusinessPlanAgentInput): Promise<WorkflowAgentResult<BusinessPlanOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "business_feasibility_and_financial_plan",
    temperature: 0.55,
    schema: BusinessPlanSchema,
    systemPrompt: businessPlanPrompt,
    userPrompt: JSON.stringify({
      ...input,
      country: input.country || "India",
      budget: input.budget || "Not specified",
      research: input.research ?? null,
      productPlan: input.productPlan ?? null,
      validation: input.validation ?? null,
      architecture: input.architecture ?? null,
    }, null, 2),
  });
  return { data, usage };
}

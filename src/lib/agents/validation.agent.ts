import { validationPrompt } from "@/src/lib/prompts/validation.prompt";
import {
  ValidationSchema,
  type ValidationAgentInput,
  type ValidationOutput,
  type WorkflowAgentResult,
} from "@/src/lib/types/workflow";
import { runStructuredPrompt } from "@/src/lib/openai/client";

export async function runValidationAgent(
  input: ValidationAgentInput
): Promise<WorkflowAgentResult<ValidationOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "validation_output",
    temperature: 0.35,
    schema: ValidationSchema,
    systemPrompt: validationPrompt,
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
      },
      null,
      2
    ),
  });

  return { data, usage };
}

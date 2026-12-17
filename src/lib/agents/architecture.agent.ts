import { architecturePrompt } from "@/src/lib/prompts/architecture.prompt";
import {
  ArchitectureSchema,
  type ArchitectureAgentInput,
  type ArchitectureOutput,
  type WorkflowAgentResult,
} from "@/src/lib/types/workflow";
import { runStructuredPrompt } from "@/src/lib/openai/client";

export async function runTechnicalArchitectAgent(
  input: ArchitectureAgentInput
): Promise<WorkflowAgentResult<ArchitectureOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "architecture_output",
    temperature: 0.2,
    schema: ArchitectureSchema,
    systemPrompt: architecturePrompt,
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
      },
      null,
      2
    ),
  });

  return { data, usage };
}

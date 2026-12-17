import { researchPrompt } from "@/src/lib/prompts/research.prompt";
import {
  ResearchSchema,
  type ResearchAgentInput,
  type ResearchOutput,
  type WorkflowAgentResult,
} from "@/src/lib/types/workflow";
import { runStructuredPrompt } from "@/src/lib/openai/client";

export async function runResearchAgent(input: ResearchAgentInput): Promise<WorkflowAgentResult<ResearchOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "research_output",
    temperature: 0.45,
    schema: ResearchSchema,
    systemPrompt: researchPrompt,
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
        memory: input.memory ?? null,
      },
      null,
      2
    ),
  });

  return { data, usage };
}

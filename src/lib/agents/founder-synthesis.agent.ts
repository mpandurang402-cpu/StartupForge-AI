import { runStructuredPrompt } from "@/src/lib/openai/client";
import { FounderSynthesisSchema, type FounderSynthesisOutput, type WorkflowAgentResult } from "@/src/lib/types/workflow";
import { founderSynthesisPrompt } from "@/src/lib/prompts/founder-synthesis.prompt";

export async function runFounderSynthesisAgent(input: Record<string, unknown>): Promise<WorkflowAgentResult<FounderSynthesisOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "founder_intelligence_synthesis",
    temperature: 0.68,
    schema: FounderSynthesisSchema,
    systemPrompt: founderSynthesisPrompt,
    userPrompt: JSON.stringify(input, null, 2),
  });
  return { data, usage };
}

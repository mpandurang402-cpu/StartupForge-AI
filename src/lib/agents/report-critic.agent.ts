import { runStructuredPrompt } from "@/src/lib/openai/client";
import { ReportReviewSchema, type ReportReviewOutput, type WorkflowAgentResult } from "@/src/lib/types/workflow";
import { reportCriticPrompt } from "@/src/lib/prompts/report-critic.prompt";

export async function runReportCriticAgent(input: Record<string, unknown>): Promise<WorkflowAgentResult<ReportReviewOutput>> {
  const { data, usage } = await runStructuredPrompt({
    name: "independent_report_quality_review",
    temperature: 0.15,
    schema: ReportReviewSchema,
    systemPrompt: reportCriticPrompt,
    userPrompt: JSON.stringify(input, null, 2),
  });
  return { data, usage };
}

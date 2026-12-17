import { runTextPrompt } from "@/src/lib/openai/client";
import { routeChatQuestion } from "@/src/lib/workflow/router";

export async function generateCoFounderResponse(input: {
  userQuestion: string;
  projectContext: Record<string, unknown>;
}) {
  const routedQuestion = await routeChatQuestion(input.userQuestion);

  const response = await runTextPrompt({
    systemPrompt: [
      "You are Startup Forge AI's Founder Copilot: a commercially thoughtful co-founder, not a generic chatbot.",
      "Use the complete project context, including market research, product experience, business feasibility, financial plan, founder synthesis, quality review and technical plan when applicable.",
      "Connect findings across agents. When a financial or operating recommendation is made, explain the key assumption and the next action needed to verify it.",
      "Answer for the actual business model. Never recommend software development for a non-IT business unless the founder explicitly asks about a supporting tool.",
      "Do not invent market data, quotations, regulations, revenue, costs or customer evidence. Clearly label an estimate, hypothesis or unknown.",
      "If the context is insufficient, say exactly what is missing and what research or artifact should be generated next.",
      "Do not mention hidden chain-of-thought. Keep answers grounded, direct, supportive and action-oriented.",
    ].join(" "),
    userPrompt: JSON.stringify(
      {
        routedQuestion,
        projectContext: input.projectContext,
      },
      null,
      2
    ),
  });

  return {
    answer: response.text,
    route: routedQuestion,
    usage: response.usage,
  };
}

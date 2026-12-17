import { zodResponseFormat } from "openai/helpers/zod";
import { getOpenAIClient } from "@/src/lib/openai/client";
import { supervisorPrompt } from "@/src/lib/prompts/supervisor.prompt";
import { ChatRouterSchema, type ChatRouterOutput } from "@/src/lib/types/workflow";

function fallbackRoute(question: string): ChatRouterOutput {
  const normalized = question.toLowerCase();

  if (/(competitor|market|pricing|trend|risk|opportunit|research)/.test(normalized)) {
    return { route: "research", confidence: 0.6, reason: "keyword match" };
  }

  if (/(architecture|backend|frontend|database|auth|security|hosting|infra)/.test(normalized)) {
    return { route: "architecture", confidence: 0.6, reason: "keyword match" };
  }

  if (/(prd|product|persona|story|mvp|revenue|metric)/.test(normalized)) {
    return { route: "product", confidence: 0.6, reason: "keyword match" };
  }

  if (/(component|route|implementation|code|collection|boilerplate|roadmap)/.test(normalized)) {
    return { route: "code", confidence: 0.6, reason: "keyword match" };
  }

  return { route: "general", confidence: 0.25, reason: "fallback general route" };
}

export async function routeChatQuestion(userQuestion: string): Promise<ChatRouterOutput> {
  try {
    const client = getOpenAIClient();
    const completion = await client.chat.completions.parse({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      temperature: 0,
      messages: [
        { role: "system", content: supervisorPrompt },
        { role: "user", content: `Question: ${userQuestion}` },
      ],
      response_format: zodResponseFormat(ChatRouterSchema, "chat_router"),
    });

    const parsed = completion.choices[0]?.message?.parsed;

    if (!parsed) {
      return fallbackRoute(userQuestion);
    }

    return parsed;
  } catch {
    return fallbackRoute(userQuestion);
  }
}

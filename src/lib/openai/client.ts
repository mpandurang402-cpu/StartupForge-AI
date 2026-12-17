import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { z } from "zod";

let openAIClient: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set");
  }

  if (!openAIClient) {
    openAIClient = new OpenAI({ apiKey });
  }

  return openAIClient;
}

export interface StructuredPromptInput<TSchema extends z.ZodTypeAny> {
  name: string;
  schema: TSchema;
  systemPrompt: string;
  userPrompt: string;
  model?: string;
  temperature?: number;
}

export async function runStructuredPrompt<TSchema extends z.ZodTypeAny>({
  name,
  schema,
  systemPrompt,
  userPrompt,
  model = process.env.OPENAI_MODEL ?? "gpt-4o-mini",
  temperature = 0.2,
}: StructuredPromptInput<TSchema>): Promise<{
  data: z.infer<TSchema>;
  usage: { inputTokens: number; outputTokens: number; totalTokens: number };
}> {
  const startTime = Date.now();
  
  console.log(`[OpenAI] Starting structured prompt: ${name}`, {
    model,
    temperature,
    systemPromptLength: systemPrompt.length,
    userPromptLength: userPrompt.length,
  });

  try {
    const client = getOpenAIClient();
    const completion = await client.chat.completions.parse({
      model,
      temperature,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: zodResponseFormat(schema, name),
    });

    const parsed = completion.choices[0]?.message?.parsed;

    if (!parsed) {
      console.error(`[OpenAI] ERROR: No structured output returned for ${name}`, {
        finishReason: completion.choices[0]?.finish_reason,
        refusal: completion.choices[0]?.message?.refusal,
      });
      throw new Error(`OpenAI did not return structured output for ${name}`);
    }

    const usage = completion.usage ?? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
    const duration = Date.now() - startTime;

    console.log(`[OpenAI] SUCCESS: ${name} completed`, {
      durationMs: duration,
      inputTokens: usage.prompt_tokens,
      outputTokens: usage.completion_tokens,
      totalTokens: usage.total_tokens,
      finishReason: completion.choices[0]?.finish_reason,
    });

    // Log a sample of the response for debugging
    const sampleData = JSON.stringify(parsed).substring(0, 500);
    console.log(`[OpenAI] Response sample (${name}):`, sampleData);

    return {
      data: parsed,
      usage: {
        inputTokens: usage.prompt_tokens ?? 0,
        outputTokens: usage.completion_tokens ?? 0,
        totalTokens: usage.total_tokens ?? 0,
      },
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    
    console.error(`[OpenAI] FAILED: ${name} failed after ${duration}ms`, {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });

    throw error;
  }
}

export async function runTextPrompt({
  systemPrompt,
  userPrompt,
  model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
  temperature = 0.4,
}: {
  systemPrompt: string;
  userPrompt: string;
  model?: string;
  temperature?: number;
}): Promise<{ text: string; usage: { inputTokens: number; outputTokens: number; totalTokens: number } }> {
  const client = getOpenAIClient();
  const completion = await client.chat.completions.create({
    model,
    temperature,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const text = completion.choices[0]?.message?.content ?? "";
  const usage = completion.usage ?? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

  return {
    text,
    usage: {
      inputTokens: usage.prompt_tokens ?? 0,
      outputTokens: usage.completion_tokens ?? 0,
      totalTokens: usage.total_tokens ?? 0,
    },
  };
}

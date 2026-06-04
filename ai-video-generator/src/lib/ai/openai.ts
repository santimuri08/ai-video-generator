import OpenAI from "openai";

/**
 * OpenAI is used for TEXT ONLY:
 *  - Writing lyrics
 *  - Enhancing prompts before sending to image/video/music APIs
 *
 * We do NOT use OpenAI for images (DALL-E is more expensive than Flux)
 * We do NOT use OpenAI for anything else.
 */

if (!process.env.OPENAI_API_KEY) {
  console.warn("⚠️ OPENAI_API_KEY is not set in .env.local");
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const OPENAI_TEXT_MODEL = "gpt-4o-mini";

interface GenerateTextOptions {
  maxTokens?: number;
  temperature?: number;
}

export async function generateText(
  systemPrompt: string,
  userPrompt: string,
  options: GenerateTextOptions = {}
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: OPENAI_TEXT_MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: options.maxTokens ?? 1024,
    temperature: options.temperature ?? 0.8,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) return "";
  return content.trim();
}

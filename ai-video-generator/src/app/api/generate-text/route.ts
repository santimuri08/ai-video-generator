import { NextResponse } from "next/server";
import { generateText } from "@/lib/ai/openai";

export const runtime = "nodejs";
export const maxDuration = 60;

const TEXT_SYSTEM_PROMPT = `You are a helpful, creative AI assistant in a creative studio app.
You help users with writing, brainstorming, generating ideas, creating memes, captions, lyrics, and any other text-based creative task.

Rules:
- Be concise and direct
- If asked for a meme or joke, make it actually funny
- If asked for captions or one-liners, keep them punchy
- Match the tone the user is asking for
- Do NOT say "I am an AI" or add disclaimers
- Just give them what they asked for`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body.prompt;
    const context = body.context;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const userInput = context ? `${prompt}\n\nContext from earlier: ${context}` : prompt;

    const text = await generateText(
      TEXT_SYSTEM_PROMPT,
      userInput,
      { maxTokens: 800, temperature: 0.85 }
    );

    return NextResponse.json({
      text,
      type: "text",
      prompt: prompt,
    });
  } catch (error) {
    console.error("Text generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { generateText } from "@/lib/ai/openai";
import { LYRICS_SYSTEM_PROMPT, buildUserPrompt } from "@/lib/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const lyrics = await generateText(
      LYRICS_SYSTEM_PROMPT,
      buildUserPrompt(prompt),
      { maxTokens: 600, temperature: 0.9 }
    );

    return NextResponse.json({ lyrics });
  } catch (error) {
    console.error("Lyrics generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
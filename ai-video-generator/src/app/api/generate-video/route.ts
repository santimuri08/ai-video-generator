import { NextResponse } from "next/server";
import { MODELS, runReplicateModelWithRetry } from "@/lib/ai/replicate";
import { generateText } from "@/lib/ai/openai";
import { VIDEO_PROMPT_ENHANCER_SYSTEM, buildUserPrompt } from "@/lib/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    let enhancedPrompt = prompt;
    try {
      enhancedPrompt = await generateText(
        VIDEO_PROMPT_ENHANCER_SYSTEM,
        buildUserPrompt(prompt),
        { maxTokens: 150, temperature: 0.7 }
      );
    } catch (err) {
      console.warn("Prompt enhancement failed:", err);
    }

    // Minimax video-01 — much better quality than Zeroscope
    const url = await runReplicateModelWithRetry(MODELS.VIDEO, {
      prompt: enhancedPrompt,
      prompt_optimizer: true,
    });

    return NextResponse.json({
      url,
      type: "video",
      prompt: enhancedPrompt,
    });
  } catch (error) {
    console.error("Video generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

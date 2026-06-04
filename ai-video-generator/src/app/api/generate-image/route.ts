import { NextResponse } from "next/server";
import { MODELS, runReplicateModelWithRetry } from "@/lib/ai/replicate";
import { generateText } from "@/lib/ai/openai";
import { IMAGE_PROMPT_ENHANCER_SYSTEM, buildUserPrompt } from "@/lib/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body.prompt;
    const context = body.context;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const userInput = context ? `${prompt}\n\nContext from earlier: ${context}` : prompt;

    let enhancedPrompt = prompt;
    try {
      enhancedPrompt = await generateText(
        IMAGE_PROMPT_ENHANCER_SYSTEM,
        buildUserPrompt(userInput),
        { maxTokens: 200, temperature: 0.7 }
      );
    } catch (err) {
      console.warn("Prompt enhancement failed:", err);
    }

    const url = await runReplicateModelWithRetry(MODELS.IMAGE, {
      prompt: enhancedPrompt,
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 90,
      num_inference_steps: 4,
    });

    return NextResponse.json({
      url,
      type: "image",
      prompt: enhancedPrompt,
    });
  } catch (error) {
    console.error("Image generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

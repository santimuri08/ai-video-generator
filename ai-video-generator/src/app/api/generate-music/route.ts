import { NextResponse } from "next/server";
import { MODELS, runReplicateModelWithRetry } from "@/lib/ai/replicate";
import { generateText } from "@/lib/ai/openai";
import { generateSong } from "@/lib/ai/suno";
import {
  MUSIC_PROMPT_ENHANCER_SYSTEM,
  LYRICS_SYSTEM_PROMPT,
  buildUserPrompt,
} from "@/lib/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * Music generation strategy:
 *  1. If SUNO_API_KEY is set → Suno (vocals + lyrics)
 *  2. Otherwise → Replicate MusicGen (instrumental)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body.prompt;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // Path 1: Suno (music WITH vocals)
    if (process.env.SUNO_API_KEY) {
      console.log("🎤 Using Suno for music with vocals");

      // OpenAI writes the lyrics
      let lyrics = "";
      try {
        lyrics = await generateText(
          LYRICS_SYSTEM_PROMPT,
          buildUserPrompt(prompt),
          { maxTokens: 400, temperature: 0.9 }
        );
      } catch (err) {
        console.warn("Lyrics generation failed, Suno will auto-generate:", err);
      }

      // Suno generates the song (with vocals singing the lyrics)
      const song = await generateSong({
        prompt: prompt,
        lyrics: lyrics,
        style: prompt,
        title: "AI Generated Song",
        instrumental: false,
        model: "V4_5",
      });

      return NextResponse.json({
        url: song.audio_url,
        type: "music",
        prompt: prompt,
        lyrics: song.lyric,
        title: song.title,
        withVocals: true,
      });
    }

    // Path 2: Replicate MusicGen (instrumental only, fallback)
    console.log("🎹 Using Replicate MusicGen (instrumental)");

    let enhancedPrompt = prompt;
    try {
      enhancedPrompt = await generateText(
        MUSIC_PROMPT_ENHANCER_SYSTEM,
        buildUserPrompt(prompt),
        { maxTokens: 120, temperature: 0.7 }
      );
    } catch (err) {
      console.warn("Prompt enhancement failed:", err);
    }

    const url = await runReplicateModelWithRetry(MODELS.MUSIC_INSTRUMENTAL, {
      prompt: enhancedPrompt,
      duration: 15,
      model_version: "stereo-large",
      output_format: "mp3",
      normalization_strategy: "peak",
    });

    return NextResponse.json({
      url,
      type: "music",
      prompt: enhancedPrompt,
      withVocals: false,
    });
  } catch (error) {
    console.error("Music generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

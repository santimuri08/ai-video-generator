import { NextResponse } from "next/server";
import path from "path";
import { MODELS, runReplicateModelWithRetry } from "@/lib/ai/replicate";
import { generateText } from "@/lib/ai/openai";
import { generateSong } from "@/lib/ai/suno";
import { combineVideoAndAudio, combineImageAndAudio } from "@/lib/utils/ffmpeg";
import {
  LYRICS_SYSTEM_PROMPT,
  IMAGE_PROMPT_ENHANCER_SYSTEM,
  VIDEO_PROMPT_ENHANCER_SYSTEM,
  buildUserPrompt,
} from "@/lib/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 800;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body.prompt;
    const reuseMusicUrl = body.reuseMusicUrl;
    const reuseLyrics = body.reuseLyrics;
    const reuseImageUrl = body.reuseImageUrl;
    const originalPrompt = body.originalPrompt;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const visualPrompt = originalPrompt || prompt;

    let musicUrl = reuseMusicUrl || "";
    let lyrics = reuseLyrics || "";
    let songTitle = "AI Music Video";

    // Generate song if not reusing
    if (!musicUrl) {
      try {
        lyrics = await generateText(
          LYRICS_SYSTEM_PROMPT,
          buildUserPrompt(prompt),
          { maxTokens: 500, temperature: 0.9 }
        );
        console.log("✅ Lyrics generated");
      } catch (err) {
        console.error("Lyrics failed:", err);
      }

      if (process.env.SUNO_API_KEY) {
        try {
          const song = await generateSong({
            prompt: prompt,
            lyrics: lyrics,
            style: prompt,
            title: "AI Music Video",
            instrumental: false,
            model: "V4_5",
          });
          musicUrl = song.audio_url;
          songTitle = song.title;
          if (song.lyric) lyrics = song.lyric;
          console.log("✅ Suno song generated");
        } catch (err) {
          console.error("Suno failed:", err);
        }
      }

      if (!musicUrl) {
        try {
          musicUrl = await runReplicateModelWithRetry(MODELS.MUSIC_INSTRUMENTAL, {
            prompt: prompt,
            duration: 30,
            model_version: "stereo-large",
            output_format: "mp3",
            normalization_strategy: "peak",
          });
          console.log("✅ Instrumental music generated");
        } catch (err) {
          console.error("Music fallback failed:", err);
        }
      }
    } else {
      console.log("♻️ Reusing existing music from previous generation");
    }

    if (!musicUrl) {
      return NextResponse.json(
        { error: "Could not generate or reuse music" },
        { status: 500 }
      );
    }

    // Generate short video clip
    let rawVideoUrl = "";
    try {
      const videoPrompt = await generateText(
        VIDEO_PROMPT_ENHANCER_SYSTEM,
        buildUserPrompt(visualPrompt),
        { maxTokens: 150, temperature: 0.7 }
      ).catch(function () { return visualPrompt; });

      console.log("🎬 Generating video clip...");
      rawVideoUrl = await runReplicateModelWithRetry(MODELS.VIDEO, {
        prompt: videoPrompt,
        prompt_optimizer: true,
      });
      console.log("✅ Video clip generated");
    } catch (err) {
      console.error("Video generation failed:", err);
    }

    // Generate fallback image if video failed
    let coverImage = reuseImageUrl || "";
    if (!rawVideoUrl && !coverImage) {
      try {
        const imgPrompt = await generateText(
          IMAGE_PROMPT_ENHANCER_SYSTEM,
          buildUserPrompt(visualPrompt),
          { maxTokens: 200, temperature: 0.7 }
        ).catch(function () { return visualPrompt; });

        coverImage = await runReplicateModelWithRetry(MODELS.IMAGE, {
          prompt: imgPrompt,
          num_outputs: 1,
          aspect_ratio: "16:9",
          output_format: "webp",
          output_quality: 90,
          num_inference_steps: 4,
        });
        console.log("✅ Cover image generated (fallback)");
      } catch (err) {
        console.error("Cover image failed:", err);
      }
    }

    // 🎯 THE KEY STEP: Combine video/image with the song
    let assembledPath = "";
    try {
      if (rawVideoUrl) {
        console.log("🔧 Assembling VIDEO + MUSIC into music video...");
        assembledPath = await combineVideoAndAudio(rawVideoUrl, musicUrl);
      } else if (coverImage) {
        console.log("🔧 Assembling IMAGE + MUSIC into music video...");
        assembledPath = await combineImageAndAudio(coverImage, musicUrl);
      }
    } catch (err) {
      console.error("Assembly failed:", err);
    }

    // Build the final URL
    let finalUrl = musicUrl;
    let hasAssembledVideo = false;
    if (assembledPath) {
      const filename = path.basename(assembledPath);
      finalUrl = "/api/media/" + filename;
      hasAssembledVideo = true;
      console.log("✅ Final music video available at:", finalUrl);
    } else {
      console.log("⚠️ Assembly failed, returning raw music URL");
    }

    return NextResponse.json({
      type: "full-video",
      lyrics,
      rawVideoUrl,
      musicUrl,
      coverImage,
      title: songTitle,
      url: finalUrl,
      hasAssembledVideo,
    });
  } catch (error) {
    console.error("Full video generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

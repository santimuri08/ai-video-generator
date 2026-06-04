/**
 * Suno is used EXCLUSIVELY for:
 *  - Music with vocals (AI-generated singing)
 *  - Songs that perform user-provided lyrics
 *
 * Suno is the only API in this app that can produce singing voices.
 * Without SUNO_API_KEY, music falls back to instrumental (Replicate).
 *
 * Docs: https://docs.sunoapi.org
 */

if (!process.env.SUNO_API_KEY) {
  console.warn("⚠️ SUNO_API_KEY is not set. Music will be instrumental only.");
}

const SUNO_BASE_URL = "https://api.sunoapi.org/api/v1";

interface SunoGenerateOptions {
  prompt: string;
  lyrics?: string;
  style?: string;
  title?: string;
  instrumental?: boolean;
  model?: "V3_5" | "V4" | "V4_5";
}

interface SunoTrack {
  id: string;
  audio_url: string;
  title: string;
  tags: string;
  lyric: string;
  duration: number;
}

export async function generateSong(options: SunoGenerateOptions): Promise<SunoTrack> {
  if (!process.env.SUNO_API_KEY) {
    throw new Error("SUNO_API_KEY is not set in .env.local");
  }

  // Step 1: Submit generation request
  const submitRes = await fetch(`${SUNO_BASE_URL}/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.SUNO_API_KEY}`,
    },
    body: JSON.stringify({
      prompt: options.lyrics ?? options.prompt,
      style: options.style ?? "pop",
      title: options.title ?? "AI Song",
      customMode: Boolean(options.lyrics),
      instrumental: options.instrumental ?? false,
      model: options.model ?? "V4_5",
      callBackUrl: "https://example.com/callback",
    }),
  });

  if (!submitRes.ok) {
    const errText = await submitRes.text();
    throw new Error(`Suno submit failed: ${errText}`);
  }

  const submitData = await submitRes.json();
  const taskId = submitData.data?.taskId;
  if (!taskId) throw new Error("Suno did not return a task ID");

  // Step 2: Poll for completion — Suno takes 30–90 seconds
  const maxAttempts = 40;
  const pollInterval = 3000;

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(function (r) {
      setTimeout(r, pollInterval);
    });

    const statusRes = await fetch(
      `${SUNO_BASE_URL}/generate/record-info?taskId=${taskId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.SUNO_API_KEY}`,
        },
      }
    );

    if (!statusRes.ok) continue;

    const statusData = await statusRes.json();
    const status = statusData.data?.status;

    if (status === "SUCCESS") {
      const tracks = statusData.data?.response?.sunoData ?? [];
      if (tracks.length === 0) throw new Error("Suno returned no tracks");

      const track = tracks[0];
      return {
        id: track.id,
        audio_url: track.audioUrl ?? track.audio_url,
        title: track.title,
        tags: track.tags,
        lyric: track.prompt ?? track.lyric,
        duration: track.duration,
      };
    }

    if (status === "FAILED" || status === "ERROR") {
      throw new Error(`Suno generation failed: ${statusData.data?.errorMessage ?? "unknown"}`);
    }
  }

  throw new Error("Suno generation timed out");
}

import Replicate from "replicate";

/**
 * Replicate is used for:
 *  - IMAGES (Flux Schnell — fast and cheap, ~$0.003)
 *  - VIDEOS (Minimax video-01 — good quality, ~$0.50/video)
 *  - INSTRUMENTAL MUSIC fallback (MusicGen — used only if Suno fails)
 *
 * We do NOT use Replicate for songs with vocals — that's Suno's job.
 */

if (!process.env.REPLICATE_API_TOKEN) {
  console.warn("⚠️ REPLICATE_API_TOKEN is not set in .env.local");
}

export const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export const MODELS = {
  IMAGE: "black-forest-labs/flux-schnell",
  VIDEO: "minimax/video-01",
  MUSIC_INSTRUMENTAL: "meta/musicgen:671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb",
} as const;

export async function runReplicateModel(
  model: string,
  input: Record<string, unknown>
): Promise<string> {
  const output = await replicate.run(model as `${string}/${string}`, { input });

  if (typeof output === "string") return output;
  if (Array.isArray(output) && output.length > 0) {
    const first = output[0];
    return typeof first === "string" ? first : String(first);
  }
  if (output && typeof output === "object" && "url" in output) {
    const url = (output as { url: () => string | URL }).url();
    return typeof url === "string" ? url : url.toString();
  }

  throw new Error("Unexpected Replicate output format");
}

/**
 * Retry wrapper for Replicate — waits and tries again on 429 rate limits.
 * With $5+ credit on Replicate, this rarely triggers.
 */
export async function runReplicateModelWithRetry(
  model: string,
  input: Record<string, unknown>,
  maxRetries: number = 2
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await runReplicateModel(model, input);
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      if (errMsg.includes("429") || errMsg.includes("Too Many Requests")) {
        const waitSec = 10 + attempt * 5;
        console.warn(`Rate limited. Waiting ${waitSec}s before retry...`);
        await new Promise(function (r) {
          setTimeout(r, waitSec * 1000);
        });
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

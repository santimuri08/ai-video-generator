import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Placeholder endpoint for server-side video assembly.
 *
 * NOTE: Full server-side video assembly with FFmpeg requires:
 *   1. Installing `fluent-ffmpeg` + having ffmpeg binary on the server
 *   2. Cloud storage (S3, R2, etc.) to save the output
 *   3. Vercel Pro plan for longer function timeouts, OR
 *   4. Running this on a different host (Railway, Render, Fly.io)
 *
 * For now, the client-side approach (src/lib/utils/ffmpeg.ts)
 * handles assembly in the browser using WebAssembly. It's free and works
 * for short clips — which is what we need for an MVP.
 *
 * If you want to switch to server-side assembly later:
 *   1. `npm install fluent-ffmpeg @types/fluent-ffmpeg`
 *   2. Install ffmpeg on your host
 *   3. Fetch the imageUrl + musicUrl, combine, upload to storage, return URL
 */
export async function POST(req: Request) {
  try {
    const { imageUrl, musicUrl } = await req.json();

    if (!imageUrl || !musicUrl) {
      return NextResponse.json(
        { error: "imageUrl and musicUrl are required" },
        { status: 400 }
      );
    }

    // Stub response — client handles actual assembly with WebAssembly FFmpeg
    return NextResponse.json({
      message: "Use client-side assembly via /lib/utils/ffmpeg.ts",
      imageUrl,
      musicUrl,
      clientSideAssembly: true,
    });
  } catch (error) {
    console.error("Assembly error:", error);
    const message = error instanceof Error ? error.message : "Assembly failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import os from "os";

export const runtime = "nodejs";

/**
 * Serves a locally-stored music video file.
 * The id is the filename in the temp directory.
 */
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;

    // Security: only allow files matching our naming pattern
    if (!/^[a-f0-9]{16}-final\.mp4$/.test(id)) {
      return NextResponse.json({ error: "Invalid media id" }, { status: 400 });
    }

    const filepath = path.join(os.tmpdir(), "ai-video-gen", id);
    if (!existsSync(filepath)) {
      return NextResponse.json({ error: "File not found or expired" }, { status: 404 });
    }

    const buffer = await readFile(filepath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Media serve error:", error);
    return NextResponse.json({ error: "Failed to serve file" }, { status: 500 });
  }
}

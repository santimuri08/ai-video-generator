import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Download proxy — fetches a remote file and streams it back with
 * Content-Disposition: attachment so browsers save it instead of opening.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const fileUrl = url.searchParams.get("url");
    const filename = url.searchParams.get("filename") ?? "download";

    if (!fileUrl) {
      return NextResponse.json({ error: "Missing url" }, { status: 400 });
    }

    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");

    // Broader allowlist including Suno's newer CDNs
    const allowedPatterns = [
      "replicate.delivery",
      "replicate.com",
      "oaidalleapiprodscus.blob.core.windows.net",
      "openai.com",
      "sunoapi.org",
      "suno.ai",
      "suno.com",
      "erweima.ai",
      "cdn1.suno.ai",
      "cdn2.suno.ai",
      "audiopipe.suno.ai",
      "aiquickdraw.com",
      "tempfile.aiquickdraw.com",
      "cloudfront.net",
      "amazonaws.com",
      "googleapis.com",
      "storage.googleapis.com",
      "r2.cloudflarestorage.com",
    ];

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(fileUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const isAllowed = allowedPatterns.some(function (pattern) {
      return (
        hostname === pattern ||
        hostname.endsWith("." + pattern) ||
        hostname.includes(pattern)
      );
    });

    if (!isAllowed) {
      console.warn("Download rejected for hostname:", hostname);
      return NextResponse.json(
        { error: "Domain not allowed: " + hostname },
        { status: 403 }
      );
    }

    console.log("📥 Downloading from:", hostname);

    const fileRes = await fetch(fileUrl);
    if (!fileRes.ok) {
      console.error("Fetch failed:", fileRes.status, fileRes.statusText);
      return NextResponse.json(
        { error: "Failed to fetch file: " + fileRes.status },
        { status: 502 }
      );
    }

    const contentType =
      fileRes.headers.get("content-type") ?? "application/octet-stream";
    const arrayBuffer = await fileRes.arrayBuffer();

    console.log("✅ Downloaded " + arrayBuffer.byteLength + " bytes");

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": 'attachment; filename="' + safeFilename + '"',
        "Content-Length": String(arrayBuffer.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Download proxy error:", error);
    const msg = error instanceof Error ? error.message : "Download failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

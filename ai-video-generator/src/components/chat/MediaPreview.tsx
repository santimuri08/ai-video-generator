"use client";

import { useState } from "react";
import { Download, Maximize2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { MediaType } from "@/lib/types";

interface MediaPreviewProps {
  url: string;
  type: MediaType;
  prompt?: string;
  className?: string;
}

/**
 * Renders generated media (image, video, or audio) with a download button
 * and optional fullscreen preview for images.
 */
export function MediaPreview({ url, type, prompt, className }: MediaPreviewProps) {
  const [fullscreen, setFullscreen] = useState(false);

  const filename = generateFilename(type, prompt);
  const downloadLabel = getDownloadLabel(type);

  return (
    <div className={cn("space-y-2", className)}>
      {type === "image" && (
        <>
          <div className="relative group rounded-xl overflow-hidden bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={prompt ?? "Generated image"}
              className="w-full h-auto object-cover"
            />
            <button
              onClick={() => setFullscreen(true)}
              className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-lg bg-background/80 backdrop-blur opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Fullscreen"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          {fullscreen && (
            <div
              onClick={() => setFullscreen(false)}
              className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/95 p-4"
            >
              <button
                onClick={() => setFullscreen(false)}
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 backdrop-blur hover:bg-background/40"
                aria-label="Close"
              >
                <X className="h-5 w-5 text-white" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={prompt ?? "Generated image"}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
        </>
      )}

      {(type === "video" || type === "full-video") && (
        <video
          src={url}
          controls
          playsInline
          className="w-full rounded-xl bg-black"
        />
      )}

      {type === "music" && (
        <div className="p-4 rounded-xl border border-border bg-card/60">
          <audio src={url} controls className="w-full" />
        </div>
      )}

      
    </div>
  );
}

function generateFilename(type: MediaType, prompt?: string): string {
  let ext = "mp4";
  if (type === "music") ext = "mp3";
  if (type === "image") ext = "png";

  const slug = prompt
    ? prompt
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 40)
        .replace(/^-|-$/g, "")
    : "generated";

  return `${slug}.${ext}`;
}

function getDownloadLabel(type: MediaType): string {
  if (type === "music") return "Download audio";
  if (type === "image") return "Download image";
  return "Download video";
}
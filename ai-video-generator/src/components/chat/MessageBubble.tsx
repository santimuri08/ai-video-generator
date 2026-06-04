"use client";

import { useState } from "react";
import { Loader2, Download, Maximize2, X, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import type { Message } from "@/lib/types";
import { useDownload } from "@/hooks/useDownload";
import { AudioPlayer } from "./AudioPlayer";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble(props: MessageBubbleProps) {
  const message = props.message;
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { download, downloading } = useDownload();

  const isUser = message.role === "user";
  const isText = message.mediaType === "text";
  const isImage = message.mediaType === "image";
  const isVideo = message.mediaType === "video";
  const isFullVideo = message.mediaType === "full-video";
  const isMusic = message.mediaType === "music";
  const hasMedia = Boolean(message.mediaUrl) && message.status === "success";
  const isGenerating = message.status === "generating";
  const isError = message.status === "error";
  const isCancelled = message.status === "cancelled";
  const isTextSuccess = isText && message.status === "success";

  // Full-video is treated as a VIDEO if URL is local /api/media/ or looks like an mp4
  const fullVideoIsVideo =
    isFullVideo &&
    message.mediaUrl
      ? message.mediaUrl.startsWith("/api/media/") ||
        message.mediaUrl.toLowerCase().includes(".mp4")
      : false;

  const wrapperClass = isUser
    ? "flex w-full justify-end"
    : "flex w-full justify-start";
  const bubbleClass = isUser
    ? "max-w-[90%] rounded-2xl px-4 py-3 bg-primary text-primary-foreground"
    : "max-w-[90%] rounded-2xl px-4 py-3 bg-card border border-border";

  function openFullscreen() { setFullscreen(true); }
  function closeFullscreen() { setFullscreen(false); }

  function getFilename(type: string): string {
    let ext = "mp4";
    if (type === "music") ext = "mp3";
    if (type === "image") ext = "webp";
    if (type === "full-video") ext = fullVideoIsVideo ? "mp4" : "mp3";
    return "ai-generated-" + Date.now() + "." + ext;
  }

  function handleDownload() {
    if (!message.mediaUrl || !message.mediaType) return;
    download(message.mediaUrl, getFilename(message.mediaType));
  }

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(function () { setCopied(false); }, 2000);
    } catch {
      toast.error("Could not copy");
    }
  }

  function renderGenerating() {
    if (!isGenerating) return null;
    return (
      <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Generating... (this can take 2-3 minutes for music videos)</span>
      </div>
    );
  }

  function renderImage() {
    if (!isImage || !hasMedia) return null;
    return (
      <div className="relative rounded-xl overflow-hidden bg-muted">
        <img
          src={message.mediaUrl}
          alt="Generated"
          className="w-full h-auto cursor-zoom-in"
          onClick={openFullscreen}
        />
        <button
          type="button"
          onClick={openFullscreen}
          className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur"
          aria-label="Fullscreen"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    );
  }

  function renderVideo() {
    if (!isVideo || !hasMedia) return null;
    return (
      <video
        src={message.mediaUrl}
        controls
        playsInline
        className="w-full rounded-xl bg-black"
      />
    );
  }

  function renderFullVideo() {
    if (!isFullVideo || !hasMedia) return null;

    if (fullVideoIsVideo) {
      return (
        <div className="space-y-2">
          <video
            src={message.mediaUrl}
            controls
            playsInline
            className="w-full rounded-xl bg-black"
          />
          {message.lyrics ? renderLyrics() : null}
        </div>
      );
    }

    // Fallback: audio only
    return (
      <div className="space-y-2">
        {message.coverImage ? (
          <div className="rounded-xl overflow-hidden bg-muted">
            <img
              src={message.coverImage}
              alt="Cover"
              className="w-full h-auto"
            />
          </div>
        ) : null}
        <AudioPlayer src={message.mediaUrl as string} />
        {message.lyrics ? renderLyrics() : null}
      </div>
    );
  }

  function renderAudio() {
    if (!isMusic || !hasMedia) return null;
    return (
      <div className="space-y-2">
        <AudioPlayer src={message.mediaUrl as string} />
        {message.lyrics ? renderLyrics() : null}
      </div>
    );
  }

  function renderLyrics() {
    if (!message.lyrics) return null;
    return (
      <details className="rounded-xl border border-border p-3">
        <summary className="text-xs font-bold uppercase tracking-widest cursor-pointer text-muted-foreground">
          View Lyrics
        </summary>
        <pre className="mt-2 text-sm whitespace-pre-wrap text-foreground/80 font-sans">
          {message.lyrics}
        </pre>
      </details>
    );
  }

  function renderDownload() {
    if (!hasMedia || !message.mediaUrl || !message.mediaType) return null;
    if (isText) return null;
    return (
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-full border border-border bg-background/50 hover:bg-background text-sm font-bold uppercase tracking-wider transition-all disabled:opacity-50"
      >
        {downloading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        {downloading ? "Downloading..." : "Download"}
      </button>
    );
  }

  function renderCopyText() {
    if (!isTextSuccess || isUser) return null;
    return (
      <button
        type="button"
        onClick={handleCopyText}
        className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        {copied ? "Copied" : "Copy"}
      </button>
    );
  }

  function renderMedia() {
    if (!hasMedia) return null;
    return (
      <div className="mt-3 space-y-2">
        {renderImage()}
        {renderVideo()}
        {renderFullVideo()}
        {renderAudio()}
        {renderDownload()}
      </div>
    );
  }

  function renderError() {
    if (!isError) return null;
    return (
      <p className="mt-2 text-sm text-destructive">
        Generation failed. Please try again.
      </p>
    );
  }

  function renderCancelled() {
    if (!isCancelled) return null;
    return (
      <p className="mt-2 text-sm text-muted-foreground italic">
        Cancelled by user.
      </p>
    );
  }

  function renderFullscreen() {
    if (!fullscreen) return null;
    if (!isImage) return null;
    return (
      <div
        onClick={closeFullscreen}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 cursor-zoom-out"
      >
        <button
          type="button"
          onClick={closeFullscreen}
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 backdrop-blur hover:bg-background/40 text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={message.mediaUrl}
          alt="Generated fullscreen"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  return (
    <>
      <div className={wrapperClass}>
        <div className={bubbleClass}>
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </p>
          {renderCopyText()}
          {renderGenerating()}
          {renderMedia()}
          {renderError()}
          {renderCancelled()}
        </div>
      </div>
      {renderFullscreen()}
    </>
  );
}

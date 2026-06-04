"use client";

import { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { GenerationOptions } from "./GenerationOptions";
import { PromptInput } from "./PromptInput";
import { MessageBubble } from "./MessageBubble";
import type { Message, MediaType } from "@/lib/types";

type AutoOrType = "auto" | MediaType;

interface ReusableAsset {
  type: MediaType;
  url: string;
  lyrics?: string;
  coverImage?: string;
  originalPrompt: string;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [mediaType, setMediaType] = useState<AutoOrType>("auto");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(function () {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  /**
   * Walk backwards through messages to find the most recent asset of a given type.
   * If type is not specified, returns the last asset of any type.
   */
  function findRecentAsset(types: MediaType[]): ReusableAsset | null {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role !== "assistant") continue;
      if (m.status !== "success") continue;
      if (!m.mediaType || !m.mediaUrl) continue;
      if (!types.includes(m.mediaType)) continue;

      // Find the user prompt that came before this assistant message
      let originalPrompt = "";
      for (let j = i - 1; j >= 0; j--) {
        if (messages[j].role === "user") {
          originalPrompt = messages[j].content;
          break;
        }
      }

      return {
        type: m.mediaType,
        url: m.mediaUrl,
        lyrics: m.lyrics,
        coverImage: m.coverImage,
        originalPrompt,
      };
    }
    return null;
  }

  function detectReferenceToPrevious(text: string): boolean {
    const lower = text.toLowerCase();
    const refPatterns = [
      "that song", "that music", "that image", "that video",
      "the song", "the music", "the image", "the video",
      "you just made", "you just created", "you created",
      "same theme", "same song", "same music",
      "this song", "this music", "this image", "this video",
      "of that", "of this", "based on that", "based on this",
    ];
    return refPatterns.some(function (p) {
      return lower.includes(p);
    });
  }

  /**
   * Build a richer context payload that includes actual asset URLs,
   * not just text descriptions.
   */
  function buildContext(userPrompt: string, detectedType: MediaType) {
    const mentionsPrevious = detectReferenceToPrevious(userPrompt);
    if (!mentionsPrevious) return {};

    // If asking for a music video referencing previous song
    if (detectedType === "full-video" || detectedType === "video") {
      const song = findRecentAsset(["music", "full-video"]);
      const image = findRecentAsset(["image"]);
      const ctx: Record<string, unknown> = {};
      if (song) {
        ctx.reuseMusicUrl = song.url;
        ctx.reuseLyrics = song.lyrics;
        ctx.originalPrompt = song.originalPrompt;
      }
      if (image) {
        ctx.reuseImageUrl = image.url;
      }
      return ctx;
    }

    // If asking for an image of a previous song
    if (detectedType === "image") {
      const song = findRecentAsset(["music", "full-video"]);
      if (song) {
        return {
          context: "Image should visually represent this song/theme: " + song.originalPrompt + (song.lyrics ? ". Lyrics excerpt: " + song.lyrics.slice(0, 200) : ""),
        };
      }
    }

    // Generic text context
    const recent = messages.slice(-4);
    const parts: string[] = [];
    for (const m of recent) {
      if (m.role === "user") parts.push("User asked: " + m.content);
    }
    return { context: parts.join(". ") };
  }

  function handleCancel() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setMessages(function (prev) {
      return prev.map(function (m) {
        if (m.status === "generating") {
          return { ...m, status: "cancelled" as const, content: "Cancelled." };
        }
        return m;
      });
    });
    toast.info("Generation cancelled");
  }

  async function handleSubmit() {
    if (!prompt.trim() || loading) return;

    const detectedType: MediaType =
      mediaType === "auto" ? detectMediaType(prompt) : mediaType;

    const contextPayload = buildContext(prompt, detectedType);

    const userMessage: Message = {
      id: uuidv4(),
      role: "user",
      content: prompt,
      timestamp: Date.now(),
    };

    const assistantId = uuidv4();
    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: getCreatingMessage(detectedType),
      mediaType: detectedType,
      timestamp: Date.now(),
      status: "generating",
    };

    setMessages(function (prev) {
      return [...prev, userMessage, assistantMessage];
    });
    const currentPrompt = prompt;
    setPrompt("");
    setLoading(true);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const endpoint = getEndpoint(detectedType);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: currentPrompt,
          ...contextPayload,
        }),
        signal: abortController.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(function () { return {}; });
        throw new Error(err.error || "Generation failed");
      }

      const data = await res.json();

      setMessages(function (prev) {
        return prev.map(function (m) {
          if (m.id !== assistantId) return m;
          if (detectedType === "text") {
            return { ...m, content: data.text || "", status: "success" as const };
          }
          return {
            ...m,
            content: getReadyMessage(detectedType),
            mediaUrl: data.url,
            coverImage: data.coverImage,
            lyrics: data.lyrics,
            status: "success" as const,
          };
        });
      });
    } catch (error) {
      const wasAborted = error instanceof Error && error.name === "AbortError";
      if (wasAborted) return;
      console.error(error);
      const msg = error instanceof Error ? error.message : "Something went wrong";
      toast.error(msg);
      setMessages(function (prev) {
        return prev.map(function (m) {
          if (m.id !== assistantId) return m;
          return { ...m, status: "error" as const };
        });
      });
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }

  return (
    <div className="flex flex-col h-[100dvh] pt-20">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <EmptyState onPick={function (p) { setPrompt(p); }} />
          ) : (
            messages.map(function (m) {
              return <MessageBubble key={m.id} message={m} />;
            })
          )}
        </div>
      </div>

      <div className="border-t border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 py-3 space-y-3">
          <GenerationOptions
            selected={mediaType}
            onSelect={setMediaType}
            disabled={loading}
          />
          <PromptInput
            value={prompt}
            onChange={setPrompt}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={loading}
            placeholder={getPlaceholder(mediaType)}
          />
          <p className="text-xs text-muted-foreground text-center">
            {mediaType === "auto"
              ? "Describe anything. Say &ldquo;of that song&rdquo; to reuse the last one."
              : "Locked to " + formatType(mediaType) + " mode"}
          </p>
        </div>
      </div>
    </div>
  );
}

function detectMediaType(prompt: string): MediaType {
  const lower = prompt.toLowerCase();

  const textKeywords = [
    "gif meme", "text meme", "meme text", "caption", "captions",
    "tweet", "post", "write me", "give me the text", "just text",
    "write a joke", "tell me a joke", "brainstorm", "ideas for",
    "explain", "summarize", "list of", "bullet points",
    "give me a name", "name ideas", "hashtags", "tagline",
  ];
  for (const kw of textKeywords) {
    if (lower.includes(kw)) return "text";
  }

  if (/\b(give me|write me?|create me?)\b/.test(lower)) {
    const mediaWords = /\b(image|picture|photo|video|clip|music|song|audio|track|beat)\b/;
    if (!mediaWords.test(lower)) return "text";
  }

  if (/\b(music video|full video|song video|lyric video|video of (this|that|the) song|video of (this|that|the) music)\b/.test(lower)) {
    return "full-video";
  }

  if (/\b(song|music|beat|melody|soundtrack|track|tune|instrumental|lo-?fi|hip-?hop|rap|pop|rock|jazz|ambient|bpm|sing|singer|vocals)\b/.test(lower)) {
    return "music";
  }

  if (/\b(video|clip|animation|animated|movie|film|scene|footage|motion)\b/.test(lower)) {
    return "video";
  }

  return "image";
}

function formatType(type: MediaType): string {
  if (type === "full-video") return "music video";
  return type;
}

function getCreatingMessage(type: MediaType): string {
  if (type === "text") return "Thinking...";
  if (type === "full-video") return "Creating your music video...";
  return "Creating your " + type + "...";
}

function getReadyMessage(type: MediaType): string {
  if (type === "full-video") return "Your music video is ready:";
  return "Your " + type + " is ready:";
}

function EmptyState(props: { onPick: (prompt: string) => void }) {
  const suggestions = [
    { label: "Meme text", text: "Give me a funny meme caption about Mondays" },
    { label: "Image", text: "A cyberpunk city at night with neon reflections" },
    { label: "Song with vocals", text: "An upbeat reggaeton song about summer nights" },
    { label: "Music video", text: "A dreamy pop song about freedom with visuals" },
  ];

  return (
    <div className="flex flex-col items-center justify-center text-center py-12 sm:py-16 space-y-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 border border-primary/30">
        <Sparkles className="h-6 w-6 text-primary" />
      </div>
      <div className="space-y-2 max-w-lg">
        <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
          What do you want <span className="gold-text">to create?</span>
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          Describe text, images, videos, music, or full music videos.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl pt-2">
        {suggestions.map(function (s) {
          return (
            <button
              key={s.text}
              onClick={function () { props.onPick(s.text); }}
              className="group p-4 rounded-xl border border-border bg-card/40 hover:bg-card hover:border-primary/40 text-left transition-all"
            >
              <div className="text-[10px] uppercase tracking-widest text-primary font-bold mb-1">
                {s.label}
              </div>
              <div className="text-sm text-foreground/80 group-hover:text-foreground">
                {s.text}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getEndpoint(type: MediaType): string {
  if (type === "text") return "/api/generate-text";
  if (type === "image") return "/api/generate-image";
  if (type === "video") return "/api/generate-video";
  if (type === "music") return "/api/generate-music";
  return "/api/generate-full-video";
}

function getPlaceholder(type: AutoOrType): string {
  if (type === "auto") return "Describe anything — text, image, video, or music...";
  if (type === "text") return "Ask for meme text, captions, ideas...";
  if (type === "image") return "Describe the image you want...";
  if (type === "video") return "Describe the video scene...";
  if (type === "music") return "Describe the song style and mood...";
  return "Describe the theme for your music video...";
}

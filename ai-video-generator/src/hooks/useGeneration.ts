"use client";

import { useState, useCallback } from "react";
import type { MediaType } from "@/lib/types";

interface UseGenerationResult {
  generate: (prompt: string, type: MediaType) => Promise<string | null>;
  loading: boolean;
  error: string | null;
  reset: () => void;
}

/**
 * Hook for making AI generation API calls.
 * Handles loading state and errors.
 */
export function useGeneration(): UseGenerationResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(
    async (prompt: string, type: MediaType): Promise<string | null> => {
      setLoading(true);
      setError(null);

      try {
        const endpoint = getEndpointForType(type);
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(function () {
            return {};
          });
          throw new Error(errData.error || "Generation failed (" + res.status + ")");
        }

        const data = await res.json();
        // Text responses return `text` instead of `url`
        if (type === "text") return (data.text as string) ?? null;
        return (data.url as string) ?? null;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const reset = useCallback(function () {
    setError(null);
    setLoading(false);
  }, []);

  return { generate, loading, error, reset };
}

function getEndpointForType(type: MediaType): string {
  if (type === "text") return "/api/generate-text";
  if (type === "image") return "/api/generate-image";
  if (type === "video") return "/api/generate-video";
  if (type === "music") return "/api/generate-music";
  return "/api/generate-full-video";
}

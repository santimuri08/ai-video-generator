"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Image as ImageIcon, Video, Music, Film, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Navbar } from "@/components/ui/Navbar";
import { MediaPreview } from "@/components/chat/MediaPreview";
import type { MediaType } from "@/lib/types";

interface GalleryItem {
  id: string;
  url: string;
  type: MediaType;
  prompt: string;
  createdAt: number;
}

const STORAGE_KEY = "ai-generator-gallery";

/**
 * Gallery page — shows all previously generated content.
 * Stored in localStorage (client-side only, resets per browser).
 * For real persistence you'd hook up a database.
 */
export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<MediaType | "all">("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch (e) {
      console.error("Failed to load gallery:", e);
    }
  }, []);

  const deleteItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const clearAll = () => {
    if (confirm("Delete all items? This cannot be undone.")) {
      setItems([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.type === filter);

  const filters: { value: MediaType | "all"; label: string; icon: typeof ImageIcon }[] = [
    { value: "all", label: "All", icon: Film },
    { value: "image", label: "Images", icon: ImageIcon },
    { value: "video", label: "Videos", icon: Video },
    { value: "music", label: "Music", icon: Music },
    { value: "full-video", label: "Music Videos", icon: Film },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <Link
                href="/generate"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to generator
              </Link>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Your Gallery
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {items.length} {items.length === 1 ? "item" : "items"} saved locally
              </p>
            </div>
            {items.length > 0 && (
              <Button variant="outline" size="sm" onClick={clearAll}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear all
              </Button>
            )}
          </div>

          {/* Filters */}
          {mounted && items.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
              {filters.map((f) => {
                const isActive = filter === f.value;
                return (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <f.icon className="h-4 w-4" />
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Content */}
          {!mounted ? null : filtered.length === 0 ? (
            <EmptyGallery />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-card/40 p-4 space-y-3"
                >
                  <MediaPreview
                    url={item.url}
                    type={item.type}
                    prompt={item.prompt}
                  />
                  <div className="space-y-2">
                    <p className="text-sm line-clamp-2 text-muted-foreground">
                      {item.prompt}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function EmptyGallery() {
  return (
    <div className="text-center py-20 space-y-4">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <Film className="h-8 w-8 text-primary" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">No items yet</h2>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Your generated content will appear here. Start by creating something!
        </p>
      </div>
      <Link href="/generate">
        <Button>Start Creating</Button>
      </Link>
    </div>
  );
}

/**
 * Helper to add an item to the gallery.
 * Export so other components can use it.
 */
export function addToGallery(item: Omit<GalleryItem, "id" | "createdAt">) {
  if (typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const items: GalleryItem[] = stored ? JSON.parse(stored) : [];
    const newItem: GalleryItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    items.unshift(newItem);
    // Cap at 50 items to avoid localStorage limits
    const capped = items.slice(0, 50);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capped));
  } catch (e) {
    console.error("Failed to save to gallery:", e);
  }
}
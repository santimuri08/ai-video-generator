"use client";

import { Wand2, Type, Image as ImageIcon, Video, Music, Film } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaType } from "@/lib/types";

type AutoOrType = "auto" | MediaType;

interface GenerationOptionsProps {
  selected: AutoOrType;
  onSelect: (type: AutoOrType) => void;
  disabled?: boolean;
}

const options: { type: AutoOrType; label: string; icon: typeof ImageIcon }[] = [
  { type: "auto", label: "Auto", icon: Wand2 },
  { type: "text", label: "Text", icon: Type },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "video", label: "Video", icon: Video },
  { type: "music", label: "Music", icon: Music },
  { type: "full-video", label: "Music Video", icon: Film },
];

export function GenerationOptions(props: GenerationOptionsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
      {options.map(function (option) {
        const isActive = props.selected === option.type;
        return (
          <button
            key={option.type}
            onClick={function () { props.onSelect(option.type); }}
            disabled={props.disabled}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card/40 text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <option.icon className="h-3.5 w-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

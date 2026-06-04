"use client";

import { useRef, useEffect } from "react";
import { ArrowUp, Square } from "lucide-react";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  loading?: boolean;
  placeholder?: string;
}

export function PromptInput(props: PromptInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(function () {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [props.value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (props.value.trim() && !props.loading) props.onSubmit();
    }
  }

  function handleButtonClick() {
    if (props.loading && props.onCancel) {
      props.onCancel();
    } else {
      props.onSubmit();
    }
  }

  const canSend = props.value.trim().length > 0;
  const showStop = props.loading === true;

  let buttonClass = "shrink-0 h-10 w-10 rounded-xl flex items-center justify-center transition-all";
  if (showStop) {
    buttonClass += " bg-foreground text-background hover:bg-foreground/90";
  } else if (canSend) {
    buttonClass += " bg-primary text-primary-foreground hover:bg-primary/90";
  } else {
    buttonClass += " bg-muted text-muted-foreground cursor-not-allowed";
  }

  return (
    <div className="relative flex items-end gap-2 p-2 rounded-2xl border border-border bg-card/60 backdrop-blur transition-all focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10">
      <textarea
        ref={textareaRef}
        value={props.value}
        onChange={function (e) { props.onChange(e.target.value); }}
        onKeyDown={handleKeyDown}
        placeholder={props.placeholder ?? "Describe what you want to create..."}
        rows={1}
        disabled={props.loading}
        className="flex-1 resize-none bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-muted-foreground disabled:opacity-50 max-h-40"
      />
      <button
        type="button"
        onClick={handleButtonClick}
        disabled={!showStop && !canSend}
        className={buttonClass}
        aria-label={showStop ? "Stop generation" : "Send message"}
      >
        {showStop ? (
          <Square className="h-4 w-4 fill-current" />
        ) : (
          <ArrowUp className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}

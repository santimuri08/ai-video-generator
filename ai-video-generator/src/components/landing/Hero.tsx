"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden grain">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=2000&auto=format&fit=crop')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80" />

      <div className="relative z-10 w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-32 pb-16 sm:pt-40 sm:pb-24">
          <div className="max-w-4xl space-y-6 sm:space-y-8">
            <div className="section-label">AI Creative Studio</div>

            <h1 className="font-display text-[14vw] sm:text-[10vw] md:text-[9vw] lg:text-[8.5rem]">
              <span className="text-foreground block">IMAGINE.</span>
              <span className="font-serif-italic violet-text">generate.</span>
              <span className="gold-text block">CREATE.</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              Turn text into videos, images, and music in seconds. One prompt, endless possibilities — all powered by AI.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link href="/generate">
                <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-primary text-primary-foreground font-bold uppercase text-sm tracking-wider hover:bg-primary/90 transition-all">
                  Enter The Studio
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
              <Link href="#how-it-works">
                <button className="w-full sm:w-auto px-8 py-4 rounded-full border border-border text-foreground font-bold uppercase text-sm tracking-wider hover:bg-card transition-all">
                  How It Works
                </button>
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-border/30 bg-background/40 backdrop-blur-sm">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-4">
              <StatBlock number="IMAGE" label="Generation" />
              <StatBlock number="VIDEO" label="Synthesis" />
              <StatBlock number="MUSIC" label="Composition" />
              <StatBlock number="LYRICS" label="Writing" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatBlock(props: { number: string; label: string }) {
  return (
    <div className="space-y-1">
      <div className="text-xl sm:text-2xl font-black gold-text tracking-tight">{props.number}</div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">
        {props.label}
      </div>
    </div>
  );
}
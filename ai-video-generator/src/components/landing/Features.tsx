import { Sparkles, Zap, Layers, Flame, Image as ImageIcon, Music } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI-Generated Content",
    description: "Videos, images, and music tailored to your prompt — not cookie-cutter templates.",
  },
  {
    icon: ImageIcon,
    title: "Visual Generation",
    description: "Every frame built around your idea. Style, mood, composition — AI-crafted.",
  },
  {
    icon: Music,
    title: "Music That Fits",
    description: "Mood-aware music generation with instruments. Pick a vibe, we handle the composition.",
  },
  {
    icon: Flame,
    title: "Full Music Videos",
    description: "Lyrics, visuals, and audio combined into one complete music video — fully automated.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Most outputs ready in under 60 seconds. Iterate quickly, create endlessly.",
  },
  {
    icon: Layers,
    title: "Any Format",
    description: "Image, short clip, audio track, or full video — one chat handles it all.",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="relative py-20 sm:py-32 border-t border-border/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-label mb-8">Features</div>

        <h2 className="font-display text-[12vw] sm:text-[8vw] md:text-7xl lg:text-8xl mb-16 sm:mb-24">
          <span className="block">EVERYTHING YOU</span>
          <span className="block">NEED.</span>
          <span className="block gold-text">NOTHING YOU DONT.</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border/40 rounded-lg overflow-hidden border border-border/40">
          {features.map(function (feature) {
            return (
              <div
                key={feature.title}
                className="group bg-background p-6 sm:p-8 hover:bg-card/60 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary mb-6 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg sm:text-xl font-black uppercase mb-3 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
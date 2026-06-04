import { Image as ImageIcon, Video, Music, Film } from "lucide-react";

const examples = [
  {
    type: "IMAGE",
    icon: ImageIcon,
    prompt: "A cyberpunk city at night, neon reflections on wet streets",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af2176?q=80&w=1200&auto=format&fit=crop",
  },
  {
    type: "VIDEO",
    icon: Video,
    prompt: "Cinematic ocean waves crashing at sunset, slow motion",
    image:
      "https://images.unsplash.com/photo-1505142468610-359e7d316be0?q=80&w=1200&auto=format&fit=crop",
  },
  {
    type: "MUSIC",
    icon: Music,
    prompt: "Chill lo-fi hip hop with soft piano, 60 BPM",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop",
  },
  {
    type: "MUSIC VIDEO",
    icon: Film,
    prompt: "A dreamy music video about road trips and open skies",
    image:
      "https://images.unsplash.com/photo-1502657877623-f66bf489d236?q=80&w=1200&auto=format&fit=crop",
  },
];

export function Examples() {
  return (
    <section
      id="examples"
      className="relative py-20 sm:py-32 border-t border-border/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-label mb-8">Examples</div>

        <h2 className="font-display text-[12vw] sm:text-[8vw] md:text-7xl lg:text-8xl mb-16 sm:mb-20">
          <span className="block">TRY PROMPTS</span>
          <span className="block font-serif-italic violet-text">like these.</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {examples.map(function (example) {
            return (
              <div
                key={example.type}
                className="group relative overflow-hidden rounded-xl border border-border/40 aspect-[4/5] sm:aspect-[4/3] cursor-pointer"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: "url('" + example.image + "')" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/70 backdrop-blur border border-border/40">
                  <example.icon className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    {example.type}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <p className="text-xs uppercase tracking-widest text-primary mb-2 font-bold">
                    Prompt
                  </p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-black leading-tight text-white">
                    &quot;{example.prompt}&quot;
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
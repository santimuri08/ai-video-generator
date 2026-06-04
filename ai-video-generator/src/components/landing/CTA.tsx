import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="relative py-20 sm:py-32 overflow-hidden border-t border-border/40">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1557672172-298e090bd0f1?q=80&w=2000&auto=format&fit=crop')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex justify-center mb-8">
          <div className="section-label">Start</div>
        </div>

        <h2 className="font-display text-[13vw] sm:text-[9vw] md:text-8xl lg:text-9xl mb-6 sm:mb-8">
          <span className="block">READY TO</span>
          <span className="block gold-text">CREATE?</span>
        </h2>

        <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mb-10">
          Your first generation takes seconds. No sign-up, no friction. Just open the studio and describe what you want.
        </p>

        <Link href="/generate">
          <button className="group inline-flex items-center gap-2 px-10 py-5 rounded-full bg-primary text-primary-foreground font-black uppercase text-base tracking-wider hover:bg-primary/90 transition-all">
            Open The Studio
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
        </Link>
      </div>
    </section>
  );
}
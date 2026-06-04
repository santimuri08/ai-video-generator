const steps = [
  {
    number: "01",
    title: "Describe Your Vision",
    description:
      "Type what you want — an image, video, music, or full music video. Natural language, no jargon.",
  },
  {
    number: "02",
    title: "AI Builds It",
    description:
      "Multiple AI models work in sync — generating visuals, composing music, writing lyrics — all from your prompt.",
  },
  {
    number: "03",
    title: "Preview & Download",
    description:
      "Get your output in seconds. View fullscreen, download instantly, or generate endless variations.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative py-20 sm:py-32 border-t border-border/40 overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1470813740244-df37b8c1edcb?q=80&w=2000&auto=format&fit=crop')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="section-label mb-8">The Process</div>

        <h2 className="font-display text-[12vw] sm:text-[8vw] md:text-7xl lg:text-8xl mb-20 sm:mb-32">
          <span className="block">NO LIMITS.</span>
          <span className="block text-muted-foreground/50">JUST CREATION</span>
          <span className="font-serif-italic gold-text">shaped by you.</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
          {steps.map(function (step, idx) {
            const isLast = idx === steps.length - 1;
            const wrapperClass = isLast
              ? "relative p-6 sm:p-8 border border-primary/40 rounded-lg bg-card/60 backdrop-blur"
              : "relative p-6 sm:p-8";
            let numberClass = "text-primary/30 border-primary/20";
            if (idx === 1) numberClass = "text-primary/60 border-primary/30";
            if (idx === 2) numberClass = "gold-text border-primary/50";

            return (
              <div key={step.number} className={wrapperClass}>
                <div className={"text-6xl sm:text-7xl font-black mb-6 pb-4 border-b " + numberClass}>
                  {step.number}
                </div>
                <h3 className="text-xl sm:text-2xl font-black uppercase mb-3 tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
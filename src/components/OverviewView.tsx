import { ArrowRight, Play } from "lucide-react";
import { useEffect, useState } from "react";
import bgImage from "../assets/bg.webp";
import walkthroughPoster from "../assets/walkthrough-poster.webp";
import {
  triggerWalkthroughPlayback,
  type Locale,
  type ViewMode,
} from "../config";
import { TRANSLATIONS } from "../i18n";

interface OverviewViewProps {
  locale: Locale;
  onSelectView: (view: ViewMode) => void;
}

export function OverviewView({ locale, onSelectView }: OverviewViewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const t = TRANSLATIONS[locale].overview;

  useEffect(() => {
    const handlePlay = () => {
      setIsPlaying(true);
    };
    window.addEventListener("sova:play-walkthrough", handlePlay);
    return () => window.removeEventListener("sova:play-walkthrough", handlePlay);
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl">
            <h1 className="font-serif text-5xl sm:text-7xl tracking-[-0.02em] leading-[0.98] text-foreground">
              {t.heroTitle}
            </h1>

            <p className="mt-7 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
              {t.heroBody}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={triggerWalkthroughPlayback}
                className="cursor-pointer mechanical-lever inline-flex items-center gap-2.5 h-11 px-6 bg-primary text-primary-foreground text-sm font-medium hover:bg-brand hover:text-foreground focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-2"
              >
                <Play className="size-3.5 fill-current" aria-hidden="true" />
                <span>{t.watchWalkthrough}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectView("architecture")}
                className="cursor-pointer mechanical-lever inline-flex items-center gap-2.5 h-11 px-6 border border-border-strong bg-surface text-foreground text-sm font-medium hover:border-foreground focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-2"
              >
                <span>{t.inspectArchitecture}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Walkthrough Video */}
          <div
            id="walkthrough-film"
            className="mt-14 border border-border bg-background scroll-mt-24"
          >
            <div className="aspect-video w-full bg-background relative overflow-hidden">
              {isPlaying ? (
                <video
                  src="/sova-launch.mp4"
                  poster={walkthroughPoster}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  className="w-full h-full object-contain bg-background block"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label={t.playWalkthroughAria}
                  className="cursor-pointer group relative w-full h-full flex flex-col items-center justify-center p-6 text-center focus-visible:outline-1 focus-visible:outline-brand"
                >
                  <img
                    src={walkthroughPoster}
                    alt=""
                    aria-hidden="true"
                    className="mechanical-lever absolute inset-0 w-full h-full object-cover object-center opacity-45 group-hover:opacity-60"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-background/60"
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="mechanical-lever inline-flex items-center justify-center size-16 bg-primary text-primary-foreground group-hover:bg-brand group-hover:text-foreground">
                      <Play className="size-6 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                    <span className="mt-5 font-mono text-xs tracking-[0.1em] uppercase text-foreground">
                      {t.watchWalkthrough}
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Three Laws */}
      <section className="py-24 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-14 max-w-2xl">
            <h2 className="font-serif text-4xl sm:text-5xl tracking-[-0.02em] text-foreground">
              {t.threeLawsHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-border pt-10">
            {t.laws.map((law) => (
              <div key={law.title} className="space-y-3">
                <h3 className="text-lg font-medium tracking-tight text-foreground">
                  {law.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {law.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Turbulent Reality */}
      <section className="py-24 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-border bg-surface">
            <div className="lg:col-span-7 min-w-0 overflow-hidden border-b lg:border-b-0 lg:border-r border-border">
              <div className="relative bg-background w-full aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden">
                <img
                  src={bgImage}
                  alt={t.turbulentImageAlt}
                  className="w-full h-full object-cover object-center grayscale contrast-125 brightness-90"
                />
              </div>
            </div>

            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
              <div className="space-y-5">
                <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.02em] leading-[1.05] text-foreground">
                  {t.turbulentHeading}
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {t.turbulentBodyPrimary}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t.turbulentBodySecondary}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Threshold */}
      <section className="py-24 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="border border-border bg-panel p-8 sm:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.02] text-foreground">
                {t.thresholdHeading}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t.thresholdBody}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectView("architecture")}
              className="cursor-pointer mechanical-lever shrink-0 inline-flex items-center gap-3 h-11 px-6 border border-border-strong bg-background text-foreground font-mono text-xs tracking-[0.08em] uppercase hover:border-foreground focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-2"
            >
              <span>{t.inspectArchitecture}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { MediaLike } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Eyebrow, Photo, PillLink } from "./ui";

type Slide = { id: string; label: string; eyebrow: string | null; heading: string; ctaLabel: string | null; ctaHref: string | null; image: MediaLike | null };

const DURATION = 7000;

export function Hero({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // People who ask for reduced motion start paused and choose when to advance.
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => media.matches && setPaused(true);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), DURATION);
    return () => clearTimeout(timer);
  }, [index, paused, slides.length]);

  if (!slides.length) return null;
  const current = slides[index % slides.length];

  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className="relative h-[calc(100svh-8.6rem)] max-h-[44rem] min-h-[30rem] overflow-hidden bg-charcoal text-white">
      {slides.map((slide, i) => (
        <div key={slide.id} aria-hidden={i !== index} className={cn("absolute inset-0 transition-opacity duration-1000", i === index ? "opacity-100" : "opacity-0")}>
          <Photo media={slide.image} sizes="100vw" priority={i === 0} />
        </div>
      ))}
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/35" />
      <div className="absolute inset-x-0 bottom-0 px-5 pb-5 lg:px-[5vw]">
        <div aria-live={paused ? "polite" : "off"}>
          {current.eyebrow && <Eyebrow className="mb-3">{current.eyebrow}</Eyebrow>}
          <h1 className="text-[clamp(2.6rem,5.6vw,5rem)] font-bold leading-[1.02] tracking-[-0.035em]">
            {current.heading}
            <span className="text-accent">.</span>
          </h1>
          {current.ctaLabel && current.ctaHref && (
            <PillLink href={current.ctaHref} className="mt-5">
              {current.ctaLabel}
            </PillLink>
          )}
        </div>
        {slides.length > 1 && (
          <>
            <div className="mt-6 flex items-center justify-between">
              <div className="flex gap-6">
                {slides.map((slide, i) => (
                  <button key={slide.id} type="button" onClick={() => setIndex(i)} aria-current={i === index} className={cn("flex items-baseline gap-2 py-2 text-sm font-bold", i !== index && "text-white/65")}>
                    <span className={cn("text-[0.65rem]", i === index && "text-accent")}>0{i + 1}</span>
                    {slide.label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setPaused(!paused)} className="grid size-11 place-items-center rounded-full border border-white/40 hover:border-accent">
                {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
                <span className="sr-only">{paused ? "Play slideshow" : "Pause slideshow"}</span>
              </button>
            </div>
            <div className="mt-2 grid h-0.5 auto-cols-fr grid-flow-col bg-white/25">
              {slides.map((slide, i) => (
                <span key={slide.id} className="overflow-hidden">
                  {i === index && (
                    <span key={`${index}-${paused}`} className="block h-full origin-left bg-accent" style={paused ? undefined : { animation: `hero-progress ${DURATION}ms linear both` }} />
                  )}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

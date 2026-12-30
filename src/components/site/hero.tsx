"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { MediaLike } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Eyebrow, Photo, PillLink } from "./ui";

type Slide = {
  id: string;
  label: string;
  eyebrow: string | null;
  heading: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  image: MediaLike | null;
  videoUrl: string | null;
};

const DURATION = 7000;
const control = "grid size-11 place-items-center rounded-full border border-white/40 hover:border-accent";

export function Hero({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [played, setPlayed] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const [visible, setVisible] = useState(true);
  // The video is only added in the browser, after we know whether the visitor wants it to play.
  const [ready, setReady] = useState(false);
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const current = slides[index % slides.length];
  const playing = current?.videoUrl && failed !== current.id ? current.videoUrl : null;
  const go = (next: number) => {
    setPlayed(0);
    setIndex(next % slides.length);
  };

  useEffect(() => {
    // People who ask for reduced motion or to save data start paused and press play if they wish.
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const apply = () => {
      if (media.matches || saveData) setPaused(true);
      setReady(true);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  // Photo slides move on after a fixed time; a video slide moves on when the video ends.
  useEffect(() => {
    if (paused || playing || slides.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), DURATION);
    return () => clearTimeout(timer);
  }, [index, paused, playing, slides.length]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    element.muted = muted;
    if (paused || !visible) element.pause();
    else
      element.play().catch((error: DOMException) => {
        // The browser refused to start it, for example to save battery.
        if (error.name === "NotAllowedError") setPaused(true);
      });
  }, [ready, playing, paused, visible, muted]);

  if (!current) return null;

  return (
    <section ref={section} aria-roledescription="carousel" aria-label="Highlights" className="relative h-[calc(100svh-8.6rem)] max-h-[44rem] min-h-[30rem] overflow-hidden bg-charcoal text-white">
      {slides.map((slide, i) => (
        <div key={slide.id} aria-hidden={i !== index} className={cn("absolute inset-0 transition-opacity duration-1000", i === index ? "opacity-100" : "opacity-0")}>
          {/* The picture shows until the video has something to show. */}
          <Photo media={slide.image} sizes="100vw" priority={i === 0} />
          {i === index && ready && playing && (
            <video
              ref={video}
              src={playing}
              muted
              playsInline
              loop={slides.length < 2}
              preload={paused ? "none" : "auto"}
              onTimeUpdate={(e) => setPlayed(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
              onEnded={() => go(index + 1)}
              onError={() => setFailed(slide.id)}
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </div>
      ))}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/35" />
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
        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex gap-4 sm:gap-6">
            {slides.length > 1 &&
              slides.map((slide, i) => (
                <button key={slide.id} type="button" onClick={() => go(i)} aria-current={i === index} className={cn("flex items-baseline gap-2 py-2 text-sm font-bold", i !== index && "text-white/65")}>
                  <span className={cn("text-[0.65rem]", i === index && "text-accent")}>0{i + 1}</span>
                  {/* On phones only the current tab is named, so they all fit. */}
                  <span className={cn(i !== index && "max-sm:sr-only")}>{slide.label}</span>
                </button>
              ))}
          </div>
          <div className="flex gap-2">
            {playing && (
              <button type="button" onClick={() => setMuted(!muted)} className={control}>
                {muted ? <VolumeX aria-hidden className="size-4" /> : <Volume2 aria-hidden className="size-4" />}
                <span className="sr-only">{muted ? "Turn sound on" : "Turn sound off"}</span>
              </button>
            )}
            {(slides.length > 1 || playing) && (
              <button type="button" onClick={() => setPaused(!paused)} className={control}>
                {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
                <span className="sr-only">{paused ? "Play" : "Pause"}</span>
              </button>
            )}
          </div>
        </div>
        {slides.length > 1 && (
          <div className="mt-2 grid h-0.5 auto-cols-fr grid-flow-col bg-white/25">
            {slides.map((slide, i) => (
              <span key={slide.id} className="overflow-hidden">
                {i === index &&
                  (playing ? (
                    <span className="block h-full origin-left bg-accent" style={{ transform: `scaleX(${played})` }} />
                  ) : (
                    <span key={`${index}-${paused}`} className="block h-full origin-left bg-accent" style={paused ? undefined : { animation: `hero-progress ${DURATION}ms linear both` }} />
                  ))}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

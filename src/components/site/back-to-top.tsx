"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Floats bottom right once the visitor has scrolled down a screen or so. */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > 400);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <a
      href="#top"
      aria-label="Back to top"
      title="Back to top"
      className={cn(
        "fixed bottom-4 right-4 z-40 grid size-12 place-items-center rounded-full bg-accent text-black shadow-lg ring-1 ring-black/10 transition-all hover:bg-black hover:text-white md:bottom-6 md:right-6",
        // Invisible also removes it from keyboard and screen-reader order.
        shown ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0",
      )}
    >
      <ArrowUp aria-hidden className="size-5" />
    </a>
  );
}

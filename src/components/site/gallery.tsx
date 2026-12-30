"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { imageSrc, type MediaLike } from "@/lib/media";

export function Gallery({ images, heading }: { images: (MediaLike & { id: string })[]; heading?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  if (!images.length) return null;
  const current = images[index];
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);

  return (
    <section className="container-x py-12">
      {heading && <h2 className="mb-6 text-2xl font-bold">{heading}</h2>}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {images.map((image, i) => (
          <li key={image.id}>
            <button
              type="button"
              className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
            >
              <Image fill src={imageSrc(image)} alt={image.alt ?? ""} sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover transition-transform duration-500 hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label="Image viewer"
        onKeyDown={(e) => (e.key === "ArrowRight" ? step(1) : e.key === "ArrowLeft" ? step(-1) : null)}
        className="m-auto h-[92dvh] w-[94vw] max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
      >
        <div className="relative h-full">
          <Image fill src={imageSrc(current)} alt={current.alt ?? ""} sizes="94vw" className="object-contain p-4" />
          <button type="button" onClick={() => dialog.current?.close()} className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/15">
            <X aria-hidden />
            <span className="sr-only">Close</span>
          </button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15">
                <ChevronLeft aria-hidden />
                <span className="sr-only">Previous image</span>
              </button>
              <button type="button" onClick={() => step(1)} className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15">
                <ChevronRight aria-hidden />
                <span className="sr-only">Next image</span>
              </button>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}

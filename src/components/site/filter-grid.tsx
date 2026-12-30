"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { type MediaLike } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Card, cardGrid } from "./ui";

export type FilterItem = { id: string; href: string; title: string; text?: string; category: string; categoryOrder?: number; media: MediaLike | null };

export function FilterGrid({ items, search, dark, emptyText = "Nothing to show yet." }: { items: FilterItem[]; search?: boolean; dark?: boolean; emptyText?: string }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const ordered = [...items].sort((a, b) => (a.categoryOrder ?? 0) - (b.categoryOrder ?? 0));
  const categories = ["All", ...new Set(ordered.map((i) => i.category).filter(Boolean))];
  const needle = query.trim().toLowerCase();
  const shown = items.filter(
    (i) => (category === "All" || i.category === category) && (!needle || `${i.title} ${i.text ?? ""} ${i.category}`.toLowerCase().includes(needle)),
  );

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.length > 2 &&
            categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === category}
                onClick={() => setCategory(c)}
                className={cn(
                  "h-9 rounded-full border px-4 text-xs font-bold transition",
                  c === category ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
                )}
              >
                {c}
              </button>
            ))}
        </div>
        {search && (
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Search</span>
            <Search aria-hidden className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="h-11 w-full rounded-full border border-line bg-white pl-11 pr-4 text-sm text-ink" />
          </label>
        )}
      </div>
      {shown.length ? (
        <div className={cardGrid}>
          {shown.map((i) => (
            <Card key={i.id} href={i.href} title={i.title} text={i.text} media={i.media} dark={dark} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-muted">{items.length ? "No matches. Try a different filter." : emptyText}</p>
      )}
    </>
  );
}

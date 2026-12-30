"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { listMedia, type MediaOption } from "@/server/media-actions";
import { Uploader } from "./uploader";

/** `contain` shows the whole file, so logos are not cropped. */
function Thumb({ item, contain }: { item: MediaOption; contain?: boolean }) {
  if (item.document) {
    return (
      <span className="grid size-full place-items-center bg-secondary p-1 text-center text-[0.65rem]">
        <span>
          <FileText aria-hidden className="mx-auto mb-1" />
          {item.title}
        </span>
      </span>
    );
  }
  return <Image src={item.url} alt={item.alt || item.title} fill sizes="160px" className={contain ? "object-contain p-1" : "object-cover"} />;
}

function Library({ selected, multiple, onPick }: { selected: string[]; multiple?: boolean; onPick: (ids: string[]) => void }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ items: MediaOption[]; pages: number } | null>(null);

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(async () => {
      const response = await listMedia(query, page);
      if (stale) return;
      if (response.ok) setResult(response.data);
      else toast.error(response.error);
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, page, version]);

  const toggle = (id: string) => {
    if (!multiple) return onPick([id]);
    onPick(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Input
          type="search"
          aria-label="Search media"
          placeholder="Search by name or description…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          className="max-w-xs"
        />
        <Uploader
          onUploaded={(ids) => {
            setQuery("");
            setPage(0);
            setVersion((v) => v + 1);
            onPick(multiple ? [...selected, ...ids] : [ids[0]]);
          }}
        />
      </div>
      {!result ? (
        <p role="status" className="py-10 text-center text-muted-foreground">
          Loading…
        </p>
      ) : result.items.length ? (
        <ul className="mt-3 grid max-h-[50dvh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
          {result.items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                title={item.title}
                aria-pressed={selected.includes(item.id)}
                onClick={() => toggle(item.id)}
                className="relative block aspect-square w-full overflow-hidden rounded-md outline-offset-[-3px] aria-pressed:outline-3 aria-pressed:outline-accent"
              >
                <Thumb item={item} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-muted-foreground">No files found.</p>
      )}
      {result && result.pages > 1 && (
        <div className="mt-3 flex items-center justify-center gap-3 text-sm">
          <Button type="button" variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          {page + 1} / {result.pages}
          <Button type="button" variant="outline" size="sm" disabled={page + 1 >= result.pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

/** Chooses one file (`value` is an id) or several in order (`value` is a list of ids). */
export function MediaPicker({ value, onChange, multiple, label }: { value: string | string[] | null; onChange: (value: string | string[]) => void; multiple?: boolean; label: string }) {
  const ids = Array.isArray(value) ? value : value ? [value] : [];
  const [open, setOpen] = useState(false);
  const [known, setKnown] = useState<Record<string, MediaOption>>({});
  const missing = ids.filter((id) => !known[id]).join(",");

  useEffect(() => {
    if (!missing) return;
    void listMedia("", 0, missing.split(",")).then((response) => {
      if (response.ok) setKnown((k) => ({ ...k, ...Object.fromEntries(response.data.items.map((i) => [i.id, i])) }));
    });
  }, [missing]);

  const set = (next: string[]) => onChange(multiple ? next : (next[0] ?? ""));
  const move = (index: number, by: number) => {
    const next = [...ids];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    set(next);
  };

  return (
    <div role="group" aria-label={label}>
      {ids.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {ids.map((id, index) => (
            <li key={id} className="w-28">
              <span className="relative block aspect-square overflow-hidden rounded-md border border-border bg-neutral-500">{known[id] && <Thumb item={known[id]} contain />}</span>
              <span className="mt-1 flex justify-center">
                {multiple && (
                  <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index, -1)}>
                    <ChevronLeft aria-hidden />
                    <span className="sr-only">Move earlier</span>
                  </Button>
                )}
                <Button type="button" variant="ghost" size="icon" onClick={() => set(ids.filter((x) => x !== id))}>
                  <X aria-hidden />
                  <span className="sr-only">Remove</span>
                </Button>
                {multiple && (
                  <Button type="button" variant="ghost" size="icon" disabled={index === ids.length - 1} onClick={() => move(index, 1)}>
                    <ChevronRight aria-hidden />
                    <span className="sr-only">Move later</span>
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            <ImagePlus aria-hidden />
            {multiple ? "Add images" : ids.length ? "Change" : "Choose file"}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription>{multiple ? "Select any number of images, then close." : "Pick a file or upload a new one."}</DialogDescription>
          </DialogHeader>
          <Library
            selected={ids}
            multiple={multiple}
            onPick={(next) => {
              set(next);
              if (!multiple) setOpen(false);
            }}
          />
          {multiple && (
            <Button type="button" onClick={() => setOpen(false)}>
              Done ({ids.length} selected)
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

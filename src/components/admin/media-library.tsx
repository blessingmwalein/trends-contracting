"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteMedia, updateMedia } from "@/server/media-actions";
import { cn } from "@/lib/utils";
import { selectClass } from "./bits";
import { Confirm } from "./confirm";
import { Uploader } from "./uploader";

type Item = { id: string; filename: string; title: string; alt: string; url: string; full: string; document: boolean; info: string };

export function MediaLibrary({ items, q, kind, page, pages }: { items: Item[]; q: string; kind: string; page: number; pages: number }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const current = items.find((i) => i.id === open);
  const href = (p: number) => `/admin/media?${new URLSearchParams({ q, kind, page: String(p) })}`;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form action="/admin/media" className="flex flex-wrap gap-2">
          <Input type="search" name="q" defaultValue={q} aria-label="Search media" placeholder="Search…" className="w-56 bg-background" />
          <select name="kind" defaultValue={kind} aria-label="File type" className={cn(selectClass, "w-auto")}>
            <option value="">All files</option>
            <option value="image">Images</option>
            <option value="document">Documents</option>
          </select>
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <Uploader onUploaded={() => router.refresh()} />
      </div>
      {items.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => setOpen(item.id)} className="block w-full overflow-hidden rounded-lg border border-border bg-background text-left hover:border-ring">
                <span className="relative grid aspect-[4/3] place-items-center bg-neutral-200">
                  {item.document ? <FileText aria-hidden className="size-10" /> : <Image src={item.url} alt={item.alt} fill sizes="240px" className="object-cover" />}
                </span>
                <span className="block truncate px-2 pt-2 text-xs font-bold">{item.title || item.filename}</span>
                <span className="block truncate px-2 pb-2 text-[0.65rem] text-muted-foreground">{item.alt || (item.document ? "Document" : "No description yet")}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-16 text-center text-muted-foreground">{q || kind ? "No files match." : "No files yet. Upload the first one."}</p>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={href(page - 1)} className="underline">Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={href(page + 1)} className="underline">Next</Link>}
        </div>
      )}
      <Dialog open={!!current} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          {current && <Details key={current.id} item={current} onClose={() => setOpen(null)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Details({ item, onClose }: { item: Item; onClose: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState(item.title);
  const [alt, setAlt] = useState(item.alt);

  return (
    <>
      <DialogHeader>
        <DialogTitle className="truncate">{item.filename}</DialogTitle>
        <DialogDescription>{item.info}</DialogDescription>
      </DialogHeader>
      {item.document ? (
        <a href={item.full} target="_blank" rel="noopener noreferrer" className="font-bold underline">Open document</a>
      ) : (
        <span className="relative block h-72 overflow-hidden rounded-md bg-neutral-200">
          <Image src={item.full} alt={item.alt} fill sizes="640px" className="object-contain" />
        </span>
      )}
      <div>
        <Label htmlFor="media-title" className="mb-1.5">Title</Label>
        <Input id="media-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} />
      </div>
      <div>
        <Label htmlFor="media-alt" className="mb-1.5">Alternative text (describes the picture)</Label>
        <Input id="media-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={250} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={async () => {
            const result = await updateMedia(item.id, title, alt);
            if (!result.ok) return void toast.error(result.error);
            toast.success("Saved");
            router.refresh();
          }}
        >
          Save details
        </Button>
        <Uploader label="Replace file" replaceId={item.id} onUploaded={() => router.refresh()} />
        <span className="grow" />
        <Confirm
          title="Delete this file?"
          description="Only files that are not used anywhere can be deleted."
          action="Delete"
          onConfirm={async () => {
            const result = await deleteMedia(item.id);
            if (!result.ok) return void toast.error(result.error);
            toast.success("Deleted");
            onClose();
            router.refresh();
          }}
        >
          <Button variant="ghost" className="text-destructive"><Trash2 aria-hidden /> Delete</Button>
        </Confirm>
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";

/** Sends one file to the server, which checks and resizes it. */
export async function uploadFile(file: File, replaceId?: string): Promise<string> {
  const query = new URLSearchParams({ filename: file.name, ...(replaceId && { replaceId }) });
  const response = await fetch(`/api/upload?${query}`, { method: "POST", body: file, headers: { "Content-Type": file.type } });
  const result: { id?: string; error?: string } = await response.json().catch(() => ({}));
  if (!response.ok || !result.id) throw new Error(result.error ?? (response.status === 413 ? "That file is too large for the server." : "The upload failed."));
  return result.id;
}

export function Uploader({ onUploaded, replaceId, label = "Upload files" }: { onUploaded: (ids: string[]) => void; replaceId?: string; label?: string }) {
  const [progress, setProgress] = useState<string | null>(null);

  const handle = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    input.value = "";
    const ids: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try {
        ids.push(await uploadFile(file, replaceId));
      } catch (error) {
        toast.error(`${file.name}: ${error instanceof Error ? error.message : "upload failed"}`);
      }
    }
    setProgress(null);
    if (ids.length) {
      toast.success(replaceId ? "File replaced" : `${ids.length} file${ids.length > 1 ? "s" : ""} uploaded`);
      onUploaded(ids);
    }
  };

  return (
    <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-secondary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
      <Upload aria-hidden className="size-4" />
      <span role="status">{progress ?? label}</span>
      <input type="file" className="sr-only" multiple={!replaceId} accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" disabled={!!progress} onChange={(e) => handle(e.target)} />
    </label>
  );
}

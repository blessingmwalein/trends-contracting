"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveSiteGallery } from "@/server/media-actions";
import { MediaPicker } from "./media-picker";

export function SiteGalleryForm({ initial }: { initial: string[] }) {
  const [ids, setIds] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <MediaPicker multiple label="Gallery photos" value={ids} onChange={(v) => setIds(v as string[])} />
      <Button
        className="mt-4"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const result = await saveSiteGallery(ids);
          setBusy(false);
          if (result.ok) toast.success("Gallery saved");
          else toast.error(result.error);
        }}
      >
        {busy ? "Saving…" : "Save gallery"}
      </Button>
    </div>
  );
}

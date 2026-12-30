"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { humanise } from "@/lib/utils";
import { addEnquiryNote, updateEnquiry } from "@/server/admin-actions";
import { selectClass } from "./bits";

const STATUSES = ["NEW", "CONTACTED", "IN_PROGRESS", "QUOTED", "WON", "LOST", "ARCHIVED"];

export function EnquiryUpdateForm({ id, users, values }: { id: string; users: [string, string][]; values: { status: string; assignedToId: string; followUpAt: string } }) {
  const router = useRouter();
  const { register, handleSubmit, formState } = useForm({ defaultValues: values });
  const submit = handleSubmit(async (data) => {
    const result = await updateEnquiry(id, data);
    if (!result.ok) return void toast.error(result.error);
    toast.success("Enquiry updated");
    router.refresh();
  });
  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <Label htmlFor="status" className="mb-1.5">Status</Label>
        <select id="status" className={selectClass} {...register("status")}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{humanise(s)}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="assignee" className="mb-1.5">Assigned to</Label>
        <select id="assignee" className={selectClass} {...register("assignedToId")}>
          <option value="">Unassigned</option>
          {users.map(([v, name]) => (
            <option key={v} value={v}>{name}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="followUpAt" className="mb-1.5">Next follow-up</Label>
        <Input id="followUpAt" type="date" {...register("followUpAt")} />
      </div>
      <Button type="submit" disabled={formState.isSubmitting}>{formState.isSubmitting ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}

export function EnquiryNoteForm({ id }: { id: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const add = async (followUp: boolean) => {
    setBusy(true);
    const result = await addEnquiryNote(id, body, followUp);
    setBusy(false);
    if (!result.ok) return void toast.error(result.error);
    setBody("");
    toast.success(followUp ? "Follow-up recorded" : "Note added");
    router.refresh();
  };
  return (
    <div>
      <Textarea aria-label="Note or follow-up" placeholder="Write a note, or describe a call, email or visit…" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" disabled={busy || !body.trim()} onClick={() => add(false)}>Add note</Button>
        <Button size="sm" variant="outline" disabled={busy || !body.trim()} onClick={() => add(true)}>Record follow-up action</Button>
      </div>
    </div>
  );
}

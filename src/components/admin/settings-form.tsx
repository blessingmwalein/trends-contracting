"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SETTING_FIELDS } from "@/lib/resources";
import { schemaFor } from "@/lib/validation";
import { saveSettings } from "@/server/admin-actions";
import { Fields } from "./fields";

export function SettingsForm({ values }: { values: Record<string, string> }) {
  const form = useForm<FieldValues>({
    resolver: zodResolver(schemaFor(SETTING_FIELDS.flatMap((g) => g.fields)), undefined, { raw: true }),
    defaultValues: values,
  });
  const submit = form.handleSubmit(
    async (data) => {
      const result = await saveSettings(data as Record<string, string>);
      if (result.ok) toast.success("Settings saved");
      else toast.error(result.error);
    },
    () => toast.error("Check the highlighted fields."),
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {SETTING_FIELDS.map((group) => (
        <Card key={group.group}>
          <CardHeader><CardTitle>{group.group}</CardTitle></CardHeader>
          <CardContent><Fields fields={group.fields} control={form.control} /></CardContent>
        </Card>
      ))}
      <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? "Saving…" : "Save settings"}</Button>
    </form>
  );
}

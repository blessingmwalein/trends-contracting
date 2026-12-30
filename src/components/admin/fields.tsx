"use client";

import { Controller, type Control, type FieldValues } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Field } from "@/lib/resources";
import { selectClass } from "./bits";
import { MediaPicker } from "./media-picker";
import { RichText } from "./rich-text";

type Spec = { label: string; value: string };

function Control_({ field, value, onChange, options, id, invalid }: { field: Field; value: unknown; onChange: (v: unknown) => void; options: [string, string][]; id: string; invalid: boolean }) {
  const text = (value ?? "") as string;
  const common = { id, "aria-invalid": invalid, "aria-describedby": `${id}-help` };
  switch (field.type) {
    case "textarea":
    case "lines":
      return <Textarea {...common} rows={field.type === "lines" ? 5 : 4} value={text} onChange={(e) => onChange(e.target.value)} />;
    case "richtext":
      return <RichText label={field.label} value={text} onChange={onChange} />;
    case "boolean":
      return <input {...common} type="checkbox" className="size-5 accent-[var(--color-accent)]" checked={!!value} onChange={(e) => onChange(e.target.checked)} />;
    case "select":
    case "relation":
      return (
        <select {...common} className={selectClass} value={text} onChange={(e) => onChange(e.target.value)}>
          <option value="">{field.required ? "Choose…" : "None"}</option>
          {options.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      );
    case "multirelation": {
      const picked = (value ?? []) as string[];
      return (
        <div className="grid gap-1 rounded-md border border-input p-3 sm:grid-cols-2">
          {options.map(([v, label]) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={picked.includes(v)} onChange={(e) => onChange(e.target.checked ? [...picked, v] : picked.filter((p) => p !== v))} />
              {label}
            </label>
          ))}
        </div>
      );
    }
    case "image":
      return <MediaPicker label={field.label} value={text} onChange={onChange} />;
    case "gallery":
      return <MediaPicker multiple label={field.label} value={(value ?? []) as string[]} onChange={onChange} />;
    case "specs": {
      const rows = (value ?? []) as Spec[];
      const edit = (i: number, patch: Partial<Spec>) => onChange(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));
      return (
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={i} className="flex gap-2">
              <Input aria-label={`Specification ${i + 1} name`} placeholder="Name" value={row.label} onChange={(e) => edit(i, { label: e.target.value })} />
              <Input aria-label={`Specification ${i + 1} value`} placeholder="Value" value={row.value} onChange={(e) => edit(i, { value: e.target.value })} />
              <Button type="button" variant="ghost" size="icon" onClick={() => onChange(rows.filter((_, n) => n !== i))}>
                <Trash2 aria-hidden />
                <span className="sr-only">Remove specification</span>
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => onChange([...rows, { label: "", value: "" }])}>
            <Plus aria-hidden /> Add specification
          </Button>
        </div>
      );
    }
    default:
      return (
        <Input {...common} type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"} value={text} onChange={(e) => onChange(e.target.value)} />
      );
  }
}

const WIDE = new Set(["richtext", "textarea", "gallery", "image", "specs", "multirelation", "lines"]);

export function Fields({ fields, control, options = {} }: { fields: Field[]; control: Control<FieldValues>; options?: Record<string, [string, string][]> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((field) => (
        <Controller
          key={field.name}
          control={control}
          name={field.name}
          render={({ field: input, fieldState }) => {
            const id = `field-${field.name}`;
            const grouped = ["richtext", "image", "gallery", "specs", "multirelation"].includes(field.type);
            const Label = grouped ? "p" : "label";
            return (
              <div className={WIDE.has(field.type) ? "sm:col-span-2" : undefined}>
                <Label {...(grouped ? {} : { htmlFor: id })} className="mb-1.5 block text-sm font-bold">
                  {field.label}
                  {field.required && <span className="text-destructive"> *</span>}
                </Label>
                <Control_ field={field} id={id} invalid={!!fieldState.error} value={input.value} onChange={input.onChange} options={field.options ?? options[field.name] ?? []} />
                <p id={`${id}-help`} className="mt-1 text-xs text-muted-foreground">
                  {fieldState.error ? <span className="font-bold text-destructive">{fieldState.error.message}</span> : field.help}
                </p>
              </div>
            );
          }}
        />
      ))}
    </div>
  );
}

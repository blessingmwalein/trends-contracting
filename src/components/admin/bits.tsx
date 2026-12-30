import { Badge } from "@/components/ui/badge";
import { cn, humanise } from "@/lib/utils";

const tones: Record<string, string> = {
  PUBLISHED: "bg-emerald-100 text-emerald-900",
  WON: "bg-emerald-100 text-emerald-900",
  DRAFT: "bg-amber-100 text-amber-900",
  IN_PROGRESS: "bg-amber-100 text-amber-900",
  NEW: "bg-orange-100 text-orange-900",
  CONTACTED: "bg-sky-100 text-sky-900",
  QUOTED: "bg-violet-100 text-violet-900",
  LOST: "bg-red-100 text-red-900",
  ARCHIVED: "bg-neutral-200 text-neutral-700",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <Badge variant="secondary" className={cn(tones[value])}>
      {humanise(value)}
    </Badge>
  );
}

export function PageTitle({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export const selectClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveRolePermissions } from "@/server/admin-actions";

export function RoleForm({ id, name, description, options, granted, locked }: { id: string; name: string; description: string; options: [string, string][]; granted: string[]; locked: boolean }) {
  const [keys, setKeys] = useState(granted);
  const [busy, setBusy] = useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        {options.map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 py-1 text-sm">
            <input type="checkbox" disabled={locked} checked={keys.includes(key)} onChange={(e) => setKeys(e.target.checked ? [...keys, key] : keys.filter((k) => k !== key))} />
            {label}
          </label>
        ))}
        {!locked && (
          <Button
            size="sm"
            className="mt-3"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const result = await saveRolePermissions(id, keys);
              setBusy(false);
              if (result.ok) toast.success(`${name} updated`);
              else toast.error(result.error);
            }}
          >
            Save permissions
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

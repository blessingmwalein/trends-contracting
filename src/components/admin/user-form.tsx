"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveUser } from "@/server/admin-actions";

type Values = { name: string; email: string; password: string; active: boolean; roleIds: string[] };

export function UserForm({ id, values, roles }: { id: string | null; values: Values; roles: { id: string; name: string; description: string | null }[] }) {
  const router = useRouter();
  const { register, handleSubmit, formState, resetField } = useForm<Values>({ defaultValues: values });
  const submit = handleSubmit(async (data) => {
    // A single ticked box can arrive as a string rather than a list.
    const roleIds = [data.roleIds].flat().filter(Boolean) as string[];
    const result = await saveUser(id, { ...data, roleIds });
    if (!result.ok) return void toast.error(result.error);
    toast.success("User saved");
    resetField("password");
    if (id) router.refresh();
    else router.replace("/admin/users");
  });
  return (
    <form onSubmit={submit} noValidate>
      <Card className="max-w-2xl">
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name" className="mb-1.5">Full name</Label>
            <Input id="name" {...register("name")} />
          </div>
          <div>
            <Label htmlFor="email" className="mb-1.5">Email</Label>
            <Input id="email" type="email" autoComplete="off" {...register("email")} />
          </div>
          <div>
            <Label htmlFor="password" className="mb-1.5">{id ? "New password (leave blank to keep)" : "Password"}</Label>
            <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
            <p className="mt-1 text-xs text-muted-foreground">At least 12 characters. Share it privately; the user can change it after signing in.</p>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-bold">Roles</legend>
            {roles.map((role) => (
              <label key={role.id} className="flex items-start gap-2 py-1 text-sm">
                <input type="checkbox" value={role.id} className="mt-1" {...register("roleIds")} />
                <span>
                  <span className="font-medium">{role.name}</span>
                  <span className="block text-xs text-muted-foreground">{role.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("active")} /> Account is active
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={formState.isSubmitting}>{formState.isSubmitting ? "Saving…" : "Save user"}</Button>
            <Button asChild variant="ghost"><Link href="/admin/users">Back to users</Link></Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

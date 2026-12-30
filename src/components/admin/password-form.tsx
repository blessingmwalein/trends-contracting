"use client";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function PasswordForm() {
  const { register, handleSubmit, reset, formState } = useForm({ defaultValues: { currentPassword: "", newPassword: "" } });
  const submit = handleSubmit(async (values) => {
    if (values.newPassword.length < 12) return void toast.error("Use at least 12 characters.");
    const { error } = await authClient.changePassword({ ...values, revokeOtherSessions: true });
    if (error) return void toast.error(error.message ?? "The password was not changed.");
    reset();
    toast.success("Password changed");
  });
  return (
    <Card className="max-w-md">
      <CardHeader><CardTitle>Change password</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={submit} method="post" className="space-y-3">
          <div>
            <Label htmlFor="current" className="mb-1.5">Current password</Label>
            <Input id="current" type="password" autoComplete="current-password" {...register("currentPassword")} />
          </div>
          <div>
            <Label htmlFor="new" className="mb-1.5">New password</Label>
            <Input id="new" type="password" autoComplete="new-password" {...register("newPassword")} />
          </div>
          <Button type="submit" disabled={formState.isSubmitting}>Change password</Button>
        </form>
      </CardContent>
    </Card>
  );
}

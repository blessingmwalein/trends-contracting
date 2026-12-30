"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const schema = z.object({ email: z.email("Enter your email address"), password: z.string().min(1, "Enter your password") });

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const submit = handleSubmit(async (values) => {
    setError("");
    const { error } = await authClient.signIn.email(values);
    if (error) {
      // One message for every credential failure, so accounts cannot be discovered.
      setError(error.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "Those details did not match an active account.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  });

  return (
    <form onSubmit={submit} noValidate method="post" className="space-y-4">
      <div>
        <Label htmlFor="email" className="mb-1.5">Email</Label>
        <Input id="email" type="email" autoComplete="username" {...register("email")} aria-invalid={!!formState.errors.email} />
        <p className="mt-1 text-xs text-destructive">{formState.errors.email?.message}</p>
      </div>
      <div>
        <Label htmlFor="password" className="mb-1.5">Password</Label>
        <Input id="password" type="password" autoComplete="current-password" {...register("password")} aria-invalid={!!formState.errors.password} />
        <p className="mt-1 text-xs text-destructive">{formState.errors.password?.message}</p>
      </div>
      {error && <p role="alert" className="text-sm font-bold text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

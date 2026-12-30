import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getActor } from "@/server/guard";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getActor()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-950 p-5">
      <div className="w-full max-w-sm rounded-2xl bg-background p-8">
        <span className="relative mb-6 block h-16 w-44">
          <Image src="/logo-africa.webp" alt="Trends Contracting" fill sizes="180px" className="object-contain object-left" priority />
        </span>
        <h1 className="mb-6 text-xl font-bold">Sign in to the dashboard</h1>
        <LoginForm />
      </div>
    </main>
  );
}

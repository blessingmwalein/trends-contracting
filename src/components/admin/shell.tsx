"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type NavGroup = { title: string; links: { href: string; label: string }[] };

export function AdminShell({ groups, user, children }: { groups: NavGroup[]; user: { name: string; roles: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const all = groups.flatMap((g) => g.links);
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  const current = all.find((l) => l.href !== "/admin" && active(l.href));
  const leaf = current && pathname !== current.href ? (pathname.endsWith("/new") ? "New" : "Edit") : null;

  const signOut = async () => {
    await authClient.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-neutral-50 lg:pl-64">
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-neutral-950 text-neutral-200 transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full max-lg:invisible")}>
        <div className="flex items-center justify-between bg-white px-5 py-3 text-neutral-900">
          <Link href="/admin" className="relative block h-11 w-32">
            <Image src="/logo.webp" alt="Trends admin" fill sizes="130px" className="object-contain object-left" />
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)}>
            <X aria-hidden />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav aria-label="Administration" className="grow overflow-y-auto px-3 pb-6">
          {groups.map((group) => (
            <div key={group.title} className="mt-4">
              <p className="px-2 text-[0.65rem] font-bold uppercase tracking-widest text-neutral-500">{group.title}</p>
              <ul className="mt-1">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      aria-current={active(l.href) ? "page" : undefined}
                      className={cn("block rounded-md px-2 py-1.5 text-sm hover:bg-white/10", active(l.href) && "bg-white/10 font-bold text-accent")}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)}>
            <Menu aria-hidden />
            <span className="sr-only">Open menu</span>
          </Button>
          <nav aria-label="Breadcrumb" className="truncate text-sm text-muted-foreground">
            <Link href="/admin" className="hover:underline">
              Dashboard
            </Link>
            {current && (
              <>
                {" / "}
                <Link href={current.href} className={cn("hover:underline", !leaf && "font-bold text-foreground")}>
                  {current.label}
                </Link>
              </>
            )}
            {leaf && <span className="font-bold text-foreground"> / {leaf}</span>}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="max-sm:hidden">
            <a href="/" target="_blank">
              <ExternalLink aria-hidden /> View website
            </a>
          </Button>
          <Link href="/admin/account" className="text-right text-xs leading-tight hover:underline">
            <span className="block font-bold">{user.name}</span>
            <span className="text-muted-foreground">{user.roles}</span>
          </Link>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut aria-hidden />
            <span className="max-sm:sr-only">Sign out</span>
          </Button>
        </div>
      </header>
      <main className="p-4 lg:p-8">{children}</main>
      <Toaster />
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PillLink } from "./ui";

export type NavLink = { label: string; href: string };

export function Header({ links, serviceLinks, logo }: { links: NavLink[]; serviceLinks: NavLink[]; logo: { src: string; alt: string } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  if (openedAt !== pathname) {
    // Close the mobile menu after navigating.
    setOpenedAt(pathname);
    setOpen(false);
  }
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 text-white shadow-sm">
      <div className="bg-white text-ink">
        <div className="flex h-[5.75rem] items-center justify-between gap-6 px-5 lg:px-[3.4vw]">
          <Link href="/" className="relative block h-14 w-36 shrink-0">
            <Image src={logo.src} alt={logo.alt} fill sizes="150px" priority className="object-contain object-left" />
          </Link>
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex gap-8 text-[0.9rem] font-bold">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={cn("block border-b-2 py-1.5 hover:text-accent", active(l.href) ? "border-accent" : "border-transparent")}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <PillLink href="/contact" className="hidden sm:inline-flex">
              Get a quote
            </PillLink>
            <button type="button" className="grid size-11 place-items-center rounded-full border border-ink/25 xl:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </div>
      </div>
      {serviceLinks.length > 0 && (
        <nav aria-label="Services" className="overflow-x-auto bg-charcoal">
          <ul className="mx-auto flex w-max items-center px-3 text-sm font-bold">
            {serviceLinks.map((l, i) => (
              <li key={l.href} className="flex items-center">
                {i > 0 && <span aria-hidden className="h-3 w-px bg-white/30" />}
                <Link href={l.href} className={cn("block whitespace-nowrap px-4 py-3 hover:text-accent sm:px-9", active(l.href) && "text-accent")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="absolute inset-x-0 top-[5.75rem] max-h-[calc(100dvh-5.75rem)] overflow-y-auto border-t border-line bg-white px-5 text-ink shadow-lg pb-8 xl:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} onClick={() => setOpen(false)} className={cn("block py-4 text-lg font-bold", active(l.href) && "text-accent")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <PillLink href="/contact" className="mt-6">
            Get a quote
          </PillLink>
        </nav>
      )}
    </header>
  );
}

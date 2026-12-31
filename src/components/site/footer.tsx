import Image from "next/image";
import Link from "next/link";
import type { NavLink } from "./header";
import { PillLink } from "./ui";

export function Footer({ settings, links, logo, profile }: { settings: Record<string, string>; links: NavLink[]; logo: { src: string; alt: string }; profile?: string }) {
  const socials = [
    ["Facebook", settings.facebookUrl],
    ["LinkedIn", settings.linkedinUrl],
    ["Instagram", settings.instagramUrl],
    ["X", settings.xUrl],
  ].filter(([, url]) => url);
  const whatsapp = settings.whatsapp?.replace(/\D/g, "");

  return (
    <footer className="bg-black text-white">
      <div className="container-x pb-20 pt-10 md:pb-10">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <span className="relative mb-3 block h-16 w-36">
              <Image src={logo.src} alt={logo.alt} fill sizes="150px" className="object-contain object-left" />
            </span>
            <address className="not-italic leading-7">
              {settings.addressLine1}
              <br />
              {settings.addressLine2}
            </address>
          </div>
          <div className="flex flex-col items-start gap-2 font-bold">
            {[settings.phone, ...(settings.otherPhones?.split(",") ?? [])]
              .map((p) => p?.trim())
              .filter(Boolean)
              .map((p) => (
                <a key={p} href={`tel:${p!.replace(/[^+\d]/g, "")}`}>
                  {p}
                </a>
              ))}
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="break-all">
                {settings.email}
              </a>
            )}
            {whatsapp && (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="mt-2 text-whatsapp">
                Chat on WhatsApp →
              </a>
            )}
            {socials.length > 0 && (
              <p className="mt-2 flex gap-4 text-sm">
                {socials.map(([name, url]) => (
                  <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                    {name}
                  </a>
                ))}
              </p>
            )}
          </div>
          <div className="flex flex-col items-start gap-4">
            <PillLink href="/contact">Request a quote</PillLink>
          </div>
        </div>
        <nav aria-label="Footer" className="mt-8">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-white/80">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
            {profile && (
              <li>
                <a href={profile} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  Company profile (PDF)
                </a>
              </li>
            )}
          </ul>
        </nav>
        <div className="mt-6 border-t border-white/20 pt-6 text-xs text-white/65">
          © {new Date().getFullYear()} {settings.siteTitle}
          {settings.footerNote && <span> · {settings.footerNote}</span>}
        </div>
      </div>
    </footer>
  );
}

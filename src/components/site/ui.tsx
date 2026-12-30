import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { imageSrc, type MediaLike } from "@/lib/media";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[0.7rem] font-bold uppercase tracking-[0.18em]", className)}>
      <span aria-hidden className="h-0.5 w-9 bg-accent" />
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, as: Tag = "h2", className }: { eyebrow?: string | null; title: string; as?: "h1" | "h2"; className?: string }) {
  return (
    <div className={className}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <Tag className="text-[clamp(2.25rem,4.4vw,3.9rem)] font-bold leading-[1.05] tracking-[-0.03em]">{title}</Tag>
    </div>
  );
}

export const pillClass =
  "group inline-flex h-12 items-center gap-6 rounded-full bg-accent pl-6 pr-1.5 text-sm font-bold text-ink transition hover:bg-[#ff8a52] disabled:opacity-60";

export function PillArrow() {
  return (
    <span className="grid size-9 place-items-center rounded-full bg-ink text-white transition-transform group-hover:rotate-45">
      <ArrowUpRight aria-hidden className="size-4" />
    </span>
  );
}

export function PillLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn(pillClass, className)}>
      {children}
      <PillArrow />
    </Link>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-bold hover:text-accent-strong">
      <ArrowLeft aria-hidden className="size-4" />
      {children}
    </Link>
  );
}

/** Fills its positioned parent. */
export function Photo({ media, sizes, priority, className, alt }: { media: MediaLike | null | undefined; sizes: string; priority?: boolean; className?: string; alt?: string }) {
  if (!media) return <span aria-hidden className="absolute inset-0 bg-gradient-to-br from-charcoal to-[#3a3c42]" />;
  return <Image fill src={imageSrc(media)} alt={alt ?? media.alt ?? ""} sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
}

export function Card({
  href,
  title,
  text,
  media,
  dark,
  portrait,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw",
}: {
  href: string;
  title: string;
  text?: string;
  media: MediaLike | null | undefined;
  dark?: boolean;
  portrait?: boolean;
  sizes?: string;
}) {
  return (
    <Link href={href} className="group reveal block">
      <span className={cn("relative block overflow-hidden rounded-xl", portrait ? "aspect-[3/4]" : "aspect-[8/5]")}>
        <Photo media={media} sizes={sizes} className={cn("transition-transform duration-500 group-hover:scale-105", portrait && "object-top")} />
      </span>
      <span className="mt-4 flex items-start justify-between gap-4">
        <span className="text-xl font-bold tracking-tight">{title}</span>
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-white transition-transform group-hover:rotate-45", dark ? "bg-accent-strong" : "bg-ink")}>
          <ArrowUpRight aria-hidden className="size-4" />
        </span>
      </span>
      {text && <span className={cn("mt-2 block max-w-md text-[0.93rem] leading-relaxed", dark ? "text-white/70" : "text-muted")}>{text}</span>}
    </Link>
  );
}

export const cardGrid = "grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

/** Header band used by listing pages. */
export function PageHero({ eyebrow, title, lead, media }: { eyebrow?: string | null; title: string; lead?: string | null; media?: MediaLike | null }) {
  return (
    <section className="relative flex min-h-[22rem] items-end overflow-hidden bg-charcoal text-white">
      {media && (
        <>
          <Photo media={media} sizes="100vw" priority alt="" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25" />
        </>
      )}
      <div className="container-x relative py-14">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} />
        {lead && <p className="mt-4 max-w-2xl text-lg text-white/80">{lead}</p>}
      </div>
    </section>
  );
}

/** Split text / image layout for service, equipment and project pages. */
export function DetailIntro({
  back,
  eyebrow,
  title,
  media,
  children,
}: {
  back: { href: string; label: string };
  eyebrow: string;
  title: string;
  media: MediaLike | null | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="container-x py-12 md:py-20">
      <BackLink href={back.href}>{back.label}</BackLink>
      <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading as="h1" eyebrow={eyebrow} title={title} />
          {children}
        </div>
        <div className="relative aspect-[5/4] overflow-hidden rounded-3xl lg:order-none">
          <Photo media={media} sizes="(min-width: 1024px) 45vw, 100vw" priority />
        </div>
      </div>
    </div>
  );
}

export function FaqList({ faqs }: { faqs: { id: string; question: string; answer: string }[] }) {
  return (
    <div className="border-t border-line">
      {faqs.map((faq) => (
        <details key={faq.id} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center gap-3 py-5 font-bold [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="text-xs transition-transform group-open:rotate-90">▶</span>
            {faq.question}
          </summary>
          <p className="max-w-3xl pb-6 pl-6 leading-relaxed text-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function NewsRows({ articles }: { articles: { id: string; slug: string; title: string; publishedAt: Date | string }[] }) {
  return (
    <ul className="border-b border-line">
      {articles.map((a) => (
        <li key={a.id} className="border-t border-line">
          <Link href={`/news/${a.slug}`} className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <time dateTime={new Date(a.publishedAt).toISOString()} className="shrink-0 text-xs font-bold text-muted">
              {new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Harare" }).format(new Date(a.publishedAt))}
            </time>
            <span className="font-bold group-hover:text-accent-strong sm:text-right">{a.title} →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

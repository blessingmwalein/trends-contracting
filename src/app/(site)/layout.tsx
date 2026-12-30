import type { Metadata } from "next";
import { connection } from "next/server";
import { BackToTop } from "@/components/site/back-to-top";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { mediaUrl } from "@/lib/media";
import { siteUrl } from "@/lib/utils";
import { getMedia, getNavigation, getSettings } from "@/server/queries";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const settings = await getSettings();
  return {
    title: { default: settings.siteTitle, template: `%s | ${settings.companyName}` },
    description: settings.seoDescription,
    openGraph: { siteName: settings.siteTitle, type: "website", locale: "en_ZW" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const [settings, navigation] = await Promise.all([getSettings(), getNavigation()]);
  const [custom, profile] = await Promise.all([getMedia(settings.logoMediaId ?? ""), getMedia(settings.profileMediaId ?? "")]);
  const logo = { src: custom ? mediaUrl(custom, 480) : "/logo-africa-white.webp", alt: settings.siteTitle ?? "Trends Contracting" };
  const at = (location: string) => navigation.filter((n) => n.location === location).map((n) => ({ label: n.label, href: n.href }));

  const organisation = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.siteTitle,
    url: siteUrl(),
    logo: new URL(logo.src, siteUrl()).href,
    email: settings.email,
    telephone: settings.phone,
    address: { "@type": "PostalAddress", streetAddress: settings.addressLine1, addressLocality: "Harare", addressCountry: "ZW" },
  };

  return (
    <div id="top">
      <a href="#main" className="sr-only z-50 bg-accent px-4 py-2 font-bold focus:not-sr-only focus:absolute focus:left-2 focus:top-2">
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation).replace(/</g, "\\u003c") }} />
      <Header links={at("HEADER")} serviceLinks={at("SERVICE_BAR")} logo={logo} />
      <main id="main">{children}</main>
      <Footer settings={settings} links={at("FOOTER")} logo={logo} profile={profile ? mediaUrl(profile) : undefined} />
      <BackToTop />
    </div>
  );
}

import { EnquiryForm } from "@/components/site/enquiry-form";
import { ListingHero } from "@/components/site/listing-hero";
import { SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getEquipmentList, getServices, getSettings } from "@/server/queries";

export const metadata = pageMeta({ title: "Contact us", description: "Request a quote or get in touch with Trends in Harare.", path: "/contact" });

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [{ service, equipment }, settings, services, fleet] = await Promise.all([searchParams, getSettings(), getServices(), getEquipmentList()]);
  const chosenService = services.find((s) => s.slug === service);
  const chosenMachine = fleet.find((e) => e.slug === equipment);
  const chosen = chosenService?.title ?? chosenMachine?.name;
  const others = settings.otherPhones?.split(",").map((p) => p.trim()).filter(Boolean) ?? [];
  const tel = (p: string) => `tel:${p.replace(/[^+\d]/g, "")}`;

  return (
    <>
      <ListingHero slug="contact" eyebrow="Get in touch" title="Contact us" lead="Tell us what you need and where. Our team will come back to you with a quote." />
      <div className="container-x grid gap-14 py-14 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-7">
          {[
            ["Head office", <address key="a" className="not-italic">{settings.addressLine1}<br />{settings.addressLine2}</address>],
            ["Gaborone office", settings.secondaryOffice],
            ["Phone", <span key="p" className="flex flex-col">{[settings.phone, ...others].filter(Boolean).map((p) => <a key={p} href={tel(p)} className="hover:text-accent-strong">{p}</a>)}</span>],
            ["Email", <a key="e" href={`mailto:${settings.email}`} className="break-all hover:text-accent-strong">{settings.email}</a>],
            ["Business hours", settings.businessHours],
          ].map(
            ([label, value]) =>
              value && (
                <div key={label as string}>
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-accent-strong">{label}</h2>
                  <div className="mt-2 font-bold leading-7">{value}</div>
                </div>
              ),
          )}
        </div>
        <div>
          <SectionHeading eyebrow="Request a quote" title="Send us an enquiry" className="mb-8" />
          <EnquiryForm
            services={services.map((s) => ({ id: s.id, label: s.title }))}
            equipment={fleet.map((e) => ({ id: e.id, label: e.name }))}
            initial={{ serviceId: chosenService?.id ?? "", equipmentId: chosenMachine?.id ?? "", subject: chosen ? `Quote: ${chosen}` : "" }}
          />
        </div>
      </div>
      {settings.mapQuery && (
        <section aria-label="Location map">
          <iframe
            title={`Map of ${settings.mapQuery}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-96 w-full border-0"
          />
        </section>
      )}
    </>
  );
}

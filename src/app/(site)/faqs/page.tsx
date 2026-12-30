import { ListingHero } from "@/components/site/listing-hero";
import { FaqList, PillLink } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getFaqs } from "@/server/queries";

export const metadata = pageMeta({ title: "Frequently asked questions", description: "Answers to common questions about quotes, services and projects.", path: "/faqs" });

export default async function FaqsPage() {
  const faqs = await getFaqs();
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ListingHero slug="faqs" eyebrow="Before you hire" title="Frequently asked questions" />
      <div className="container-x py-14">
        {faqs.length ? <FaqList faqs={faqs} /> : <p className="text-muted">No questions published yet.</p>}
        <PillLink href="/contact" className="mt-10">Ask us something else</PillLink>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import CaseBrief from "@/components/CaseBrief";
import QuoteModal from "@/components/QuoteModal";
import Reveal, { SplitText } from "@/components/Reveal";
import { caseStudies, type CaseStudy } from "@/lib/caseStudies";
import { workItems, type WorkItem } from "@/lib/work";

const SITE = "https://www.blockframe.cloud";

export const metadata: Metadata = {
  title: "Case briefs",
  description:
    "How the BlockFrame Labs motion films were built: the challenge, the decisions and how each cut unfolds, from Kiln and Loonen to Token Pocket and tock.",
  alternates: {
    canonical: SITE + "/work/case-studies",
  },
  openGraph: {
    title: "Case briefs | BlockFrame Labs",
    description:
      "How the BlockFrame Labs motion films were built: the challenge, the decisions and how each cut unfolds.",
    url: SITE + "/work/case-studies",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "BlockFrame Labs case briefs" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Case briefs | BlockFrame Labs",
    description:
      "How the BlockFrame Labs motion films were built: the challenge, the decisions and how each cut unfolds.",
    images: ["/images/og-preview.png"],
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE },
    { "@type": "ListItem", position: 2, name: "Work", item: SITE + "/work" },
    { "@type": "ListItem", position: 3, name: "Case briefs", item: SITE + "/work/case-studies" },
  ],
};

const listSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "BlockFrame Labs motion case briefs",
  itemListElement: caseStudies.map((study, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: study.kicker + ": " + study.summary,
  })),
};

export default function CaseStudiesPage() {
  const entries = caseStudies
    .map((study) => ({ study, item: workItems.find((entry) => entry.id === study.itemId) }))
    .filter((entry): entry is { study: CaseStudy; item: WorkItem } => entry.item !== undefined);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }}
      />
      <Navigation />

      <main id="main-content" className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-12 md:pt-40">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-text-muted">
            <li>
              <Link href="/" className="transition-colors hover:text-primary-light">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/work" className="transition-colors hover:text-primary-light">
                Work
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-text-secondary" aria-current="page">
              Case briefs
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl">
          <Reveal as="p" variant="wipe" className="vf-kicker">
            Case briefs
          </Reveal>
          <SplitText
            as="h1"
            text="How the motion films were built."
            className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
          />
          <Reveal as="p" delay={120} className="mt-6 text-lg leading-8 text-text-secondary">
            Four motion pieces made from scratch. The brief each one answered, the decisions that
            shaped it, and how the cut unfolds. Each film plays in full.
          </Reveal>
          <Reveal delay={180}>
            <nav aria-label="Briefs" className="mt-8 flex flex-wrap gap-3">
              {entries.map(({ item }) => (
                <a key={item.id} href={"#" + item.id} className="vf-chip">
                  {item.title}
                </a>
              ))}
            </nav>
          </Reveal>
        </header>

        {entries.map(({ study, item }) => (
          <CaseBrief key={study.itemId} study={study} item={item} />
        ))}

        <section className="mt-20 border-t border-border pt-12">
          <div className="max-w-3xl">
            <SplitText
              as="h2"
              text="Want one for your product?"
              className="text-3xl font-bold tracking-tight text-text-primary"
            />
            <Reveal as="p" delay={90} className="mt-3 text-base leading-7 text-text-secondary">
              Send the product, the audience and the date. We reply with scope, price and
              turnaround.
            </Reveal>
            <Reveal delay={150} className="mt-8 flex flex-wrap gap-3">
              <QuoteModal label="Get a quote for a similar film" className="vf-btn" lane="Motion graphics" />
              <Link href="/motion-design" className="vf-btn-ghost">
                Motion design services
              </Link>
              <Link href="/work" className="vf-btn-ghost">
                All work
              </Link>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WorkCard from "@/components/WorkCard";
import QuoteModal from "@/components/QuoteModal";
import Reveal, { SplitText } from "@/components/Reveal";
import { motionCategories, motionItems, motionShowcase } from "@/lib/motionDesign";

export const metadata: Metadata = {
  title: "Motion design",
  description:
    "Motion design from BlockFrame Labs: product launches, brand films, kinetic type and 3D renders, built to your brand and sized for where they run.",
  alternates: {
    canonical: "https://www.blockframe.cloud/motion-design",
  },
  openGraph: {
    title: "Motion design | BlockFrame Labs",
    description:
      "Product launches, brand films, kinetic type and 3D renders, built to your brand and sized for where they run.",
    url: "https://www.blockframe.cloud/motion-design",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "BlockFrame Labs motion design" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Motion design | BlockFrame Labs",
    description:
      "Product launches, brand films, kinetic type and 3D renders, built to your brand and sized for where they run.",
    images: ["/images/og-preview.png"],
  },
};

const motionServiceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Motion design",
  serviceType: "Motion design",
  description:
    "Product launches, brand films, kinetic type and 3D renders, built to your brand and sized for where they run.",
  provider: { "@id": "https://www.blockframe.cloud/#organization" },
  areaServed: "Worldwide",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Motion design categories",
    itemListElement: motionCategories.map((category, index) => ({
      "@type": "Offer",
      position: index + 1,
      itemOffered: {
        "@type": "Service",
        name: category.name,
        description: category.text,
      },
    })),
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.blockframe.cloud" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Motion design",
      item: "https://www.blockframe.cloud/motion-design",
    },
  ],
};

const motionListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "BlockFrame Labs motion design work",
  itemListElement: motionShowcase.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "VideoObject",
      name: item.title,
      description: "Motion graphics work from BlockFrame Labs",
      contentUrl: `https://www.blockframe.cloud${item.src}`,
      thumbnailUrl: item.poster
        ? `https://www.blockframe.cloud${item.poster}`
        : "https://www.blockframe.cloud/images/og-preview.png",
      uploadDate: "2026-12-07T00:00:00Z",
    },
  })),
};

export default function MotionDesignPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(motionServiceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(motionListSchema) }}
      />
      <Navigation />

      <main id="main-content" className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-12 md:pt-40">
        <header className="max-w-3xl">
          <Reveal as="p" variant="wipe" className="vf-kicker">
            Motion design
          </Reveal>
          <SplitText
            as="h1"
            text="Motion that makes the product land."
            className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
          />
          <Reveal as="p" delay={120} className="mt-6 text-lg leading-8 text-text-secondary">
            Product launches, brand films, kinetic type and 3D, built to your brand and sized for
            where they run. Watch the cuts, then tell us what needs moving.
          </Reveal>
          <Reveal delay={180} className="mt-8 flex flex-wrap gap-3">
            <QuoteModal label="Get a quote" className="vf-btn" lane="Motion graphics" />
            <Link href="/work#motion-graphics" className="vf-btn-ghost">
              See all motion work
            </Link>
          </Reveal>
          <Reveal delay={240}>
            <nav aria-label="Motion categories" className="mt-8 flex flex-wrap gap-3">
              {motionCategories.map((category) => (
                <a key={category.id} href={"#" + category.id} className="vf-chip">
                  {category.name}
                </a>
              ))}
            </nav>
          </Reveal>
          <Reveal delay={300} className="mt-6">
            <Link href="/work/case-studies" className="text-sm font-semibold text-primary-light">
              Read how the motion films were built
            </Link>
          </Reveal>
        </header>

        {motionCategories.map((category) => {
          const items = motionItems(category);
          if (items.length === 0) return null;
          return (
            <section
              key={category.id}
              id={category.id}
              className="mt-20 scroll-mt-28 border-t border-border pt-12"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <SplitText
                    as="h2"
                    text={category.name}
                    className="text-3xl font-bold tracking-tight text-text-primary"
                  />
                  <Reveal as="p" delay={90} className="mt-3 text-base leading-7 text-text-secondary">
                    {category.text}
                  </Reveal>
                </div>
                <QuoteModal
                  label={category.ctaLabel}
                  className="vf-btn-ghost"
                  lane="Motion graphics"
                />
              </div>

              <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                  <Reveal key={category.id + "-" + item.id} delay={index * 70} className="h-full">
                    <WorkCard item={item} items={items} />
                  </Reveal>
                ))}
              </div>
            </section>
          );
        })}

        <section className="mt-20 border-t border-border pt-12">
          <div className="max-w-3xl">
            <SplitText
              as="h2"
              text="Have a launch coming?"
              className="text-3xl font-bold tracking-tight text-text-primary"
            />
            <Reveal as="p" delay={90} className="mt-3 text-base leading-7 text-text-secondary">
              Send the product, the date, and where the film will run. We reply with scope, price,
              and turnaround. SaaS demos and product walkthroughs are quoted per project; ask and
              we will share private samples that fit.
            </Reveal>
            <Reveal delay={150} className="mt-8 flex flex-wrap gap-3">
              <QuoteModal
                label="Get a quote for motion design"
                className="vf-btn"
                lane="Motion graphics"
              />
              <Link href="/contact" className="vf-btn-ghost">
                Contact
              </Link>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

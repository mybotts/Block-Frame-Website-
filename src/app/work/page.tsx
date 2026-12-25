import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WorkCard from "@/components/WorkCard";
import Reveal, { SplitText } from "@/components/Reveal";
import { itemsByLane, lanes, workItems } from "@/lib/work";

const portfolioLanes = [...lanes].sort((a, b) => Number(b.id === "motion-graphics") - Number(a.id === "motion-graphics"));

export const metadata: Metadata = {
  title: "Work",
  description:
    "Video work from BlockFrame Labs: ads, short-form, long-form, and motion graphics, cut to hold attention.",
  alternates: {
    canonical: "https://www.blockframe.cloud/work",
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "Work | BlockFrame Labs",
    description:
      "Video work from BlockFrame Labs: ads, short-form, long-form, and motion graphics, cut to hold attention.",
    url: "https://www.blockframe.cloud/work",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "BlockFrame Labs Video Work" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Work | BlockFrame Labs",
    description:
      "Video work from BlockFrame Labs: ads, short-form, long-form, and motion graphics.",
    images: ["/images/og-preview.png"],
  },
};

const workVideoListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "BlockFrame Labs Selected Video Work",
  itemListElement: workItems.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "VideoObject",
      name: item.title,
      description: `${item.lane}${item.note ? ": " + item.note : ""}`,
      contentUrl: `https://www.blockframe.cloud${item.src}`,
      thumbnailUrl: item.poster
        ? `https://www.blockframe.cloud${item.poster}`
        : "https://www.blockframe.cloud/images/og-preview.png",
      uploadDate: "2026-12-07T00:00:00Z",
    },
  })),
};

export default function WorkPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(workVideoListSchema) }}
      />
      <Navigation />

      <main id="main-content" className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-12 md:pt-40">
        <header className="max-w-3xl">
          <Reveal as="p" variant="wipe" className="vf-kicker">
            Work
          </Reveal>
          <SplitText
            as="h1"
            text="Cuts you can watch in full."
            className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
          />
          <Reveal as="p" delay={120} className="mt-6 text-lg leading-8 text-text-secondary">
            Every cut here plays in full. Pick a lane, watch the work, then tell us
            what needs cutting.
          </Reveal>
          <Reveal delay={180}>
            <nav aria-label="Lanes" className="mt-8 flex flex-wrap gap-3">
              {portfolioLanes.map((lane) => (
                <a key={lane.id} href={"#" + lane.id} className="vf-chip">
                  {lane.name}
                </a>
              ))}
            </nav>
          </Reveal>
          <Reveal delay={240} className="mt-6">
            <Link href="/work/case-studies" className="vf-btn-ghost">
              Read the case briefs
            </Link>
          </Reveal>
        </header>

        {portfolioLanes.map((lane) => {
          const items = itemsByLane(lane.id);
          return (
            <section
              key={lane.id}
              id={lane.id}
              className="mt-20 scroll-mt-28 border-t border-border pt-12"
            >
              <div className="max-w-2xl">
                <SplitText
                  as="h2"
                  text={lane.name}
                  className="text-3xl font-bold tracking-tight text-text-primary"
                />
                <Reveal as="p" delay={90} className="mt-3 text-base leading-7 text-text-secondary">
                  {lane.for} {lane.get}
                </Reveal>
              </div>

              {items.length > 0 ? (
                <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((item, index) => (
                    <Reveal key={item.id} delay={index * 70} className="h-full">
                      <WorkCard item={item} items={items} />
                    </Reveal>
                  ))}
                </div>
              ) : (
                <Reveal as="p" delay={90} className="mt-8 text-sm text-text-muted">
                  {lane.name} samples stay private. We share private links on request.{" "}
                  <Link href="/#quote" className="text-primary-light">
                    Ask for them
                  </Link>
                  .
                </Reveal>
              )}
            </section>
          );
        })}
      </main>

      <Footer />
    </>
  );
}

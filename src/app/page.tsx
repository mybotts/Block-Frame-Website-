import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FilmHome from "@/components/home/FilmHome";
import { archivo, plexMono } from "@/lib/filmFonts";
import { faqItems } from "@/lib/faq";
import { homeItems, itemsByLane, lanes, stageItems } from "@/lib/work";

export const metadata: Metadata = {
  title: {
    absolute: "Short-Form and Ad Video Editing Agency | BlockFrame Labs",
  },
  description:
    "BlockFrame Labs cuts short-form, ads, long-form and motion graphics that hold attention and move viewers to the next step. See the work, then tell us what needs cutting.",
  alternates: {
    canonical: "https://www.blockframe.cloud/",
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "Short-Form and Ad Video Editing Agency | BlockFrame Labs",
    description:
      "One offer, four lanes. Long-form, short-form, ads, and motion graphics, cut to hold attention and move the viewer to the next step.",
    url: "https://www.blockframe.cloud/",
    siteName: "BlockFrame Labs",
    images: [
      {
        url: "/images/og-preview.png",
        width: 1200,
        height: 630,
        alt: "BlockFrame Labs - Video Editing Agency",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Short-Form and Ad Video Editing Agency | BlockFrame Labs",
    description:
      "One offer, four lanes. Long-form, short-form, ads, and motion graphics, cut to hold attention and move the viewer to the next step.",
    images: ["/images/og-preview.png"],
  },
};

const tickerItems = [
  "Long-form",
  "Short-form",
  "Ads",
  "Hooks",
  "Captions",
  "Pacing",
  "Sound design",
  "9:16 masters",
  "Cutdowns",
];

const valueProps = [
  "Priced per project, quoted before we start",
  "One editor, no account managers",
  "Notes applied until the cut is right",
];

const whatGoesIn = [
  "Hook and pacing",
  "Captions and on-screen text",
  "B-roll and graphics",
  "Sound design and music",
  "Exports sized for each platform",
];

const processSteps = [
  {
    number: "01",
    title: "Brief",
    text: "You send the footage, the goal, and a reference if you have one. We confirm scope, price, and turnaround before anything starts.",
  },
  {
    number: "02",
    title: "First cut",
    text: "We build the cut around the hook and the payoff, then send a review link.",
  },
  {
    number: "03",
    title: "Notes",
    text: "You leave timestamped notes. We apply them in the next pass.",
  },
  {
    number: "04",
    title: "Delivery",
    text: "You get the masters in the formats you need, plus the project files if you want them.",
  },
];

const otherServices = [
  {
    title: "Motion design",
    href: "/motion-design",
  },
  {
    title: "AI systems and services",
    href: "/services/ai-systems",
  },
  {
    title: "Web and app engineering",
    href: "/services/web-apps",
  },
  {
    title: "Voice agent",
    href: "/marketplace/products/voice-agent-24-7",
  },
];

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Video editing",
  serviceType: "Video editing",
  provider: { "@id": "https://www.blockframe.cloud/#organization" },
  areaServed: "Worldwide",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Video editing lanes",
    itemListElement: lanes.map((lane, index) => ({
      "@type": "Offer",
      position: index + 1,
      itemOffered: {
        "@type": "Service",
        name: lane.name,
        description: lane.for,
      },
    })),
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function Home() {
  const emptyLanes = lanes.filter((lane) => itemsByLane(lane.id).length === 0);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <Navigation />

      {/* The homepage carries its own type and film chrome; the rest of the site is untouched. */}
      <div className={`film-home-page ${archivo.variable} ${plexMono.variable}`}>
        <FilmHome
          stageItems={stageItems}
          lanes={lanes}
          homeItems={homeItems}
          emptyLaneNames={emptyLanes.map((lane) => lane.name)}
          faqItems={faqItems}
          tickerItems={tickerItems}
          valueProps={valueProps}
          whatGoesIn={whatGoesIn}
          processSteps={processSteps}
          otherServices={otherServices}
        />
        <Footer />
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import QuoteForm from "@/components/QuoteForm";
import QuoteModal from "@/components/QuoteModal";
import WorkCard from "@/components/WorkCard";
import Stage3D from "@/components/Stage3D";
import Ticker from "@/components/Ticker";
import Faq from "@/components/Faq";
import Reveal, { SplitText } from "@/components/Reveal";
import { faqItems } from "@/lib/faq";
import { homeItems, itemsByLane, lanes, stageItems } from "@/lib/work";

export const metadata: Metadata = {
  title: {
    absolute: "BlockFrame Labs | Video Editing Studio",
  },
  description:
    "BlockFrame Labs is a video editing studio. Long-form, short-form, ads, and motion graphics, cut to hold attention and move the viewer to the next step.",
  alternates: {
    canonical: "https://www.blockframe.cloud/",
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "BlockFrame Labs | Video Editing Studio",
    description:
      "One offer, four lanes. Long-form, short-form, ads, and motion graphics, cut to hold attention and move the viewer to the next step.",
    url: "https://www.blockframe.cloud/",
    siteName: "BlockFrame Labs",
    images: [
      {
        url: "/images/og-preview.png",
        width: 1200,
        height: 630,
        alt: "BlockFrame Labs - Video Editing Studio",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BlockFrame Labs | Video Editing Studio",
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

      <main id="main-content" className="overflow-hidden">
        {/* ================= HERO ================= */}
        <section className="mx-auto w-full max-w-7xl px-6 pb-16 pt-32 md:px-12 md:pb-20 md:pt-40">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal as="p" variant="wipe" className="vf-hero-label">
                Video editing studio
              </Reveal>
              <SplitText
                as="h1"
                text="Video that does the selling."
                className="mt-5 text-5xl font-extrabold leading-[1.02] tracking-tight text-text-primary md:text-7xl"
              />
              <Reveal
                as="p"
                delay={140}
                className="mt-6 max-w-xl text-lg leading-8 text-text-secondary"
              >
                One offer, four lanes. Send the footage or the brief and we return work built
                to hold attention and move the viewer to the next step.
              </Reveal>
              <Reveal delay={220} className="mt-9 flex flex-col gap-3 sm:flex-row">
                <QuoteModal />
                <Link href="/work" className="vf-btn-ghost">
                  See the work
                </Link>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Stage3D items={stageItems} />
            </div>
          </div>

          <ul className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-3">
            {valueProps.map((item, index) => (
              <Reveal
                as="li"
                key={item}
                delay={index * 80}
                className="flex items-start gap-3 text-sm text-text-secondary"
              >
                <span aria-hidden="true" className="mt-0.5 text-primary-light">
                  &#10003;
                </span>
                {item}
              </Reveal>
            ))}
          </ul>
        </section>

        <Ticker items={tickerItems} />

        {/* ================= LANES ================= */}
        <section id="lanes" className="px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-2xl">
              <Reveal as="p" variant="wipe" className="vf-kicker">
                The offer
              </Reveal>
              <SplitText
                as="h2"
                text="Four lanes, one editor."
                className="display-heading mt-4 text-4xl font-extrabold text-text-primary md:text-6xl"
              />
            </div>

            <div className="mt-12">
              {lanes.map((lane, index) => (
                <Reveal
                  as="article"
                  key={lane.id}
                  delay={index * 70}
                  className="grid gap-4 border-t border-border py-8 md:grid-cols-[auto_1fr_auto] md:items-start md:gap-10"
                >
                  <span className="text-sm font-semibold tabular-nums text-text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <SplitText
                      as="h3"
                      text={lane.name}
                      className="text-3xl font-bold tracking-tight text-text-primary"
                    />
                    <p className="mt-3 max-w-xl text-base leading-7 text-text-secondary">
                      {lane.for}
                    </p>
                    <p className="mt-2 max-w-xl text-base leading-7 text-text-secondary">
                      {lane.get}
                    </p>
                  </div>
                  <a href="#quote" className="vf-btn-ghost self-start">
                    Quote this lane
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= WORK ================= */}
        <section id="work" className="border-t border-border bg-surface px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto w-full max-w-7xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <Reveal as="p" variant="wipe" className="vf-kicker">
                  Proof
                </Reveal>
                <SplitText
                  as="h2"
                  text="Selected work"
                  className="display-heading mt-4 text-4xl font-extrabold text-text-primary md:text-6xl"
                />
                <Reveal as="p" delay={100} className="mt-5 text-lg leading-8 text-text-secondary">
                  Client work and spec work, labelled. Hover a tile to preview it, click for
                  the full cut.
                </Reveal>
              </div>
              <Reveal delay={160}>
                <Link href="/work" className="vf-btn-ghost self-start md:self-auto">
                  See all work
                </Link>
              </Reveal>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {homeItems.map((item, index) => (
                <Reveal key={item.id} delay={index * 70} className="h-full">
                  <WorkCard item={item} items={homeItems} />
                </Reveal>
              ))}
            </div>

            {emptyLanes.length > 0 && (
              <Reveal delay={140} className="mt-6">
                <div className="flex flex-col gap-3 rounded-xl border border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                  <p className="text-sm leading-6 text-text-secondary">
                    <span className="font-semibold text-text-primary">
                      {emptyLanes.map((lane) => lane.name).join(" and ")} samples stay
                      private.
                    </span>{" "}
                    We share private links on request, so nothing public stands in for the
                    work.
                  </p>
                  <a
                    href="#quote"
                    className="shrink-0 text-sm font-semibold text-primary-light"
                  >
                    Ask for the private link &rarr;
                  </a>
                </div>
              </Reveal>
            )}
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section id="process" className="border-t border-border px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto w-full max-w-7xl">
            <div className="max-w-2xl">
              <Reveal as="p" variant="wipe" className="vf-kicker">
                How it works
              </Reveal>
              <SplitText
                as="h2"
                text="Brief, cut, notes, delivery."
                className="mt-4 text-4xl font-bold tracking-tight text-text-primary md:text-5xl"
              />
              <Reveal as="p" delay={100} className="mt-5 text-lg leading-8 text-text-secondary">
                You send footage. We handle the cut. We take on a small number of projects at
                a time, so the editor you brief is the editor cutting your video.
              </Reveal>
            </div>

            <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <Reveal
                  as="h3"
                  className="text-sm font-semibold uppercase tracking-[0.16em] text-text-muted"
                >
                  What goes into a cut
                </Reveal>
                <ul className="mt-6 grid gap-3">
                  {whatGoesIn.map((item, index) => (
                    <Reveal
                      as="li"
                      key={item}
                      delay={index * 60}
                      className="vf-card flex items-center gap-3 px-5 py-4 text-base text-text-primary"
                    >
                      <span aria-hidden="true" className="text-primary-light">
                        &#10003;
                      </span>
                      {item}
                    </Reveal>
                  ))}
                </ul>
              </div>

              <div>
                <Reveal
                  as="h3"
                  className="text-sm font-semibold uppercase tracking-[0.16em] text-text-muted"
                >
                  The four steps
                </Reveal>
                <ol className="mt-6">
                  {processSteps.map((step, index) => (
                    <Reveal
                      as="li"
                      key={step.number}
                      delay={index * 70}
                      className="grid gap-2 border-t border-border py-5 sm:grid-cols-[3rem_1fr] sm:gap-6"
                    >
                      <span className="text-sm font-semibold tabular-nums text-text-muted">
                        {step.number}
                      </span>
                      <div>
                        <h4 className="text-lg font-bold text-text-primary">{step.title}</h4>
                        <p className="mt-2 text-sm leading-6 text-text-secondary">
                          {step.text}
                        </p>
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section className="border-t border-border bg-surface px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Reveal as="p" variant="wipe" className="vf-kicker">
                FAQ
              </Reveal>
              <SplitText
                as="h2"
                text="Questions buyers ask."
                className="mt-4 text-4xl font-bold tracking-tight text-text-primary md:text-5xl"
              />
              <Reveal as="p" delay={100} className="mt-5 text-lg leading-8 text-text-secondary">
                If yours is not here, put it in the brief and we will answer it with the
                quote.
              </Reveal>
            </div>
            <Reveal delay={120}>
              <Faq items={faqItems} />
            </Reveal>
          </div>
        </section>

        {/* ================= QUOTE ================= */}
        <section id="quote" className="border-t border-border px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <Reveal as="p" variant="wipe" className="vf-kicker">
                Quote
              </Reveal>
              <SplitText
                as="h2"
                text="Tell us what needs cutting."
                className="mt-4 text-4xl font-bold tracking-tight text-text-primary md:text-5xl"
              />
              <Reveal
                as="p"
                delay={100}
                className="mt-5 max-w-md text-lg leading-8 text-text-secondary"
              >
                Send the goal, the footage, and the deadline. We reply with scope, price,
                and turnaround.
              </Reveal>
              <Reveal delay={160} className="mt-8">
                <a
                  href="https://calendly.com/blockframemedia/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm font-semibold text-primary-light"
                >
                  Prefer a call? Book 30 minutes &rarr;
                </a>
              </Reveal>
            </div>
            <Reveal delay={120}>
              <QuoteForm />
            </Reveal>
          </div>
        </section>

        {/* ================= ALSO FROM THE STUDIO ================= */}
        <section id="services" className="border-t border-border px-6 py-10 md:px-12">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-muted">Also from BlockFrame Labs</p>
            <ul className="flex flex-wrap gap-x-7 gap-y-2">
              {otherServices.map((service) => (
                <li key={service.href}>
                  <Link
                    href={service.href}
                    className="text-sm font-semibold text-text-secondary transition-colors hover:text-primary-light"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

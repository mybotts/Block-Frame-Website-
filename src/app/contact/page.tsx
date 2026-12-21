import type { Metadata } from "next";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import QuoteForm from "@/components/QuoteForm";
import Faq from "@/components/Faq";
import Reveal, { SplitText } from "@/components/Reveal";
import EmailLink from "@/components/EmailLink";
import { faqItems } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Contact and FAQ",
  description:
    "Questions buyers ask about video editing, and a form to request a quote from BlockFrame Labs.",
  alternates: {
    canonical: "https://www.blockframe.cloud/contact",
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "Contact and FAQ | BlockFrame Labs",
    description:
      "Questions buyers ask about video editing, and a form to request a quote from BlockFrame Labs.",
    url: "https://www.blockframe.cloud/contact",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "Contact BlockFrame Labs" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact and FAQ | BlockFrame Labs",
    description:
      "Questions buyers ask about video editing, and a form to request a quote from BlockFrame Labs.",
    images: ["/images/og-preview.png"],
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

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navigation />

      <main id="main-content" className="overflow-hidden">
        <section className="mx-auto w-full max-w-7xl px-6 pb-16 pt-32 md:px-12 md:pb-20 md:pt-40">
          <header className="max-w-3xl">
            <Reveal as="p" variant="wipe" className="vf-kicker">
              Contact and FAQ
            </Reveal>
            <SplitText
              as="h1"
              text="Questions and a quote."
              className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
            />
            <Reveal as="p" className="mt-6 text-lg leading-8 text-text-secondary">
              Send the goal, the footage, and the deadline. We reply with scope, price,
              and turnaround.
            </Reveal>
            <p className="mt-4 text-base leading-7 text-text-secondary">
              Not sure what to include?{" "}
              <Link
                href="/brief"
                className="font-semibold text-primary-light underline decoration-current/40 underline-offset-4 hover:decoration-current"
              >
                Start with the brief builder <span aria-hidden="true">→</span>
              </Link>
            </p>
          </header>

          <div className="mt-14 grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <Reveal as="h2" className="text-2xl font-bold tracking-tight text-text-primary">
                Direct
              </Reveal>
              <Reveal as="p" delay={60} className="mt-4 text-base leading-7 text-text-secondary">
                Email works if you already know what you need.
              </Reveal>
              <Reveal as="p" delay={120} className="mt-6">
                <EmailLink
                  href="mailto:contact@blockframe.cloud"
                  className="text-lg font-semibold text-primary-light"
                  innerHtml="contact@blockframe.cloud"
                />
              </Reveal>
              <Reveal as="p" delay={180} className="mt-8">
                <a
                  href="https://calendly.com/blockframemedia/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vf-btn-ghost"
                >
                  Prefer a call? Book 30 minutes
                </a>
              </Reveal>
            </div>

            <Reveal delay={90}>
              <QuoteForm />
            </Reveal>
          </div>
        </section>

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
              <Reveal as="p" delay={80} className="mt-5 text-lg leading-8 text-text-secondary">
                If yours is not here, put it in the brief and we will answer it with the
                quote.
              </Reveal>
            </div>
            <Reveal delay={120}>
              <Faq items={faqItems} />
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

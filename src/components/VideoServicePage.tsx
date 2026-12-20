import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WorkCard from "@/components/WorkCard";
import QuoteModal from "@/components/QuoteModal";
import Reveal, { SplitText } from "@/components/Reveal";
import { videoServiceExamples, type VideoService } from "@/lib/videoServices";

const SITE = "https://www.blockframe.cloud";

/** Shared layout for the video editing service pages in src/lib/videoServices.ts. */
export default function VideoServicePage({ service }: { service: VideoService }) {
  const examples = videoServiceExamples(service);
  const url = SITE + "/services/" + service.slug;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.description,
    provider: { "@id": SITE + "/#organization" },
    areaServed: "Worldwide",
    url,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Services", item: SITE + "/#services" },
      { "@type": "ListItem", position: 3, name: service.title, item: url },
    ],
  };
  const faqSchema =
    service.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: service.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }
      : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      ) : null}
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
              <Link href="/#services" className="transition-colors hover:text-primary-light">
                Services
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-text-secondary" aria-current="page">
              {service.title}
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl">
          <Reveal as="p" variant="wipe" className="vf-kicker">
            Service
          </Reveal>
          <SplitText
            as="h1"
            text={service.h1}
            className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
          />
          <Reveal as="p" delay={120} className="mt-6 text-lg leading-8 text-text-secondary">
            {service.description}
          </Reveal>
          <Reveal delay={180} className="mt-8 flex flex-wrap gap-3">
            <QuoteModal label="Get a quote" className="vf-btn" lane={service.lane} />
            <Link href="/brief" className="vf-btn-ghost">
              Build a brief first
            </Link>
          </Reveal>
        </header>

        <section className="mt-20 grid gap-8 border-t border-border pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <SplitText as="h2" text="Who it is for" className="text-3xl font-bold tracking-tight text-text-primary" />
          <ul className="grid gap-3">
            {service.forWho.map((line) => (
              <li key={line} className="flex gap-3 text-base leading-7 text-text-secondary">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                {line}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20 border-t border-border pt-12">
          <SplitText as="h2" text="What you get" className="text-3xl font-bold tracking-tight text-text-primary" />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {service.included.map((entry) => (
              <div key={entry.title} className="vf-card p-6">
                <h3 className="text-lg font-bold text-text-primary">{entry.title}</h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{entry.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 border-t border-border pt-12">
          <SplitText as="h2" text="How it runs" className="text-3xl font-bold tracking-tight text-text-primary" />
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {service.steps.map((step, index) => (
              <li key={step.title} className="vf-card p-6">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary-light">
                  {"0" + (index + 1)}
                </span>
                <h3 className="mt-2 text-lg font-bold text-text-primary">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20 border-t border-border pt-12">
          <SplitText as="h2" text="Related work" className="text-3xl font-bold tracking-tight text-text-primary" />
          {service.examplesNote ? (
            <Reveal as="p" delay={90} className="mt-3 max-w-2xl text-base leading-7 text-text-secondary">
              {service.examplesNote}
            </Reveal>
          ) : null}
          {examples.length > 0 ? (
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {examples.map((item, index) => (
                <Reveal key={item.id} delay={index * 70} className="h-full">
                  <WorkCard item={item} items={examples} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal as="p" delay={90} className="mt-4 text-sm text-text-muted">
              Samples for this service stay private. We share private links on request:{" "}
              <Link href="/contact" className="text-primary-light">
                tell us what you need
              </Link>
              .
            </Reveal>
          )}
        </section>

        {service.faqs.length > 0 ? (
          <section className="mt-20 border-t border-border pt-12">
            <SplitText as="h2" text="Questions" className="text-3xl font-bold tracking-tight text-text-primary" />
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {service.faqs.map((faq) => (
                <div key={faq.q} className="vf-card p-6">
                  <h3 className="text-base font-bold text-text-primary">{faq.q}</h3>
                  <p className="mt-2 text-sm leading-6 text-text-secondary">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-20 border-t border-border pt-12">
          <div className="max-w-3xl">
            <SplitText as="h2" text="Start a project." className="text-3xl font-bold tracking-tight text-text-primary" />
            <Reveal as="p" delay={90} className="mt-3 text-base leading-7 text-text-secondary">
              Send the goal, the footage or assets, and the deadline. We reply with scope, price and
              turnaround.
            </Reveal>
            <Reveal delay={150} className="mt-8 flex flex-wrap gap-3">
              <QuoteModal label="Get a quote" className="vf-btn" lane={service.lane} />
              <Link href="/contact" className="vf-btn-ghost">
                Contact
              </Link>
            </Reveal>
            <div className="mt-8">
              <p className="vf-kicker">Related</p>
              <nav aria-label="Related pages" className="mt-3 flex flex-wrap gap-3">
                {service.related.map((link) => (
                  <Link key={link.href} href={link.href} className="vf-chip">
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

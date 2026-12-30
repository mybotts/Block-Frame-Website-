import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import IrisGate from "@/components/IrisGate";
import Reveal, { SplitText } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Iris, a free skill for 9:16 talking-head shorts",
  description:
    "Iris turns a talking take into a premium 9:16 short, built in code on your own machine. Free download, no API keys, nothing uploaded.",
  alternates: {
    canonical: "https://www.blockframe.cloud/iris",
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "Iris, a free skill for 9:16 talking-head shorts | BlockFrame Labs",
    description:
      "You talk to the camera. Iris cuts it, frames it vertical and builds every scene on your words.",
    url: "https://www.blockframe.cloud/iris",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "Iris by BlockFrame Labs" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Iris, a free skill for 9:16 talking-head shorts | BlockFrame Labs",
    description:
      "You talk to the camera. Iris cuts it, frames it vertical and builds every scene on your words.",
    images: ["/images/og-preview.png"],
  },
};

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Iris",
  applicationCategory: "MultimediaApplication",
  description:
    "A skill that turns a talking take into a 9:16 short, built in code on your own machine.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    url: "https://www.blockframe.cloud/iris",
  },
  publisher: {
    "@type": "Organization",
    name: "BlockFrame Labs",
    url: "https://www.blockframe.cloud",
  },
};

const features = [
  {
    title: "You, in your real colour",
    body: "Two-word captions under your chin, and you are on screen most of the time. The colour of your take is never touched.",
  },
  {
    title: "Things behind your head",
    body: "One huge word, a row of your own videos playing, a light bulb that switches on. The cut-out runs on your machine.",
  },
  {
    title: "Full-screen scenes",
    body: "A white circle opens a light grey spotlight with one real object that acts on your word: a receipt that prints, a stopwatch that runs.",
  },
  {
    title: "Sound made in code",
    body: "Clicks, paper, whooshes and hits, each on a move. Your own music goes underneath if you want it.",
  },
  {
    title: "It listens first",
    body: "Iris reads your take, cuts the mistakes, tightens the pauses and picks the 40 to 55 seconds that hold together.",
  },
  {
    title: "Nothing leaves your machine",
    body: "No API keys, no stock, no image generator, nothing uploaded. Every video costs nothing to make.",
  },
];

const requirements = [
  "Node 22 or newer",
  "Python 3.10 to 3.13",
  "ffmpeg on the PATH",
  "About 4 GB of free disk",
];

const tools = [
  "MiniMax Code",
  "Claude Code",
  "Codex",
  "Cursor",
  "Windsurf",
  "Devin",
  "Gemini CLI",
];

const steps = [
  {
    title: "Follow, share, enter your email",
    body: "Follow @blockframelabs and share Iris on X, then enter your email. The confirmation email carries the download link.",
  },
  {
    title: "Unzip and install",
    body: "Run node install.mjs. It copies Iris into the skills folder of every tool it finds on the machine.",
  },
  {
    title: "Set it up once",
    body: "Run setup (about 1.5 GB of free tools, once) and then selftest, which must print SELFTEST OK.",
  },
];

export default function IrisPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <Navigation />

      <main id="main-content" className="overflow-hidden">
        <section className="mx-auto w-full max-w-7xl px-6 pb-16 pt-32 md:px-12 md:pb-20 md:pt-40">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <header className="max-w-2xl">
              <Reveal as="p" variant="wipe" className="vf-kicker">
                Free download
              </Reveal>
              <SplitText
                as="h1"
                text="Iris turns your talking take into a 9:16 short."
                className="mt-4 text-4xl font-extrabold tracking-tight text-text-primary md:text-6xl"
              />
              <Reveal as="p" className="mt-6 text-lg leading-8 text-text-secondary">
                A skill you install once and run on your own machine. You talk to the camera,
                Iris cuts the mistakes, tightens the pauses, frames it vertical and builds every
                scene on your words.
              </Reveal>
              <Reveal as="p" delay={80} className="mt-6 text-base leading-7 text-text-secondary">
                Made for Reels, TikTok and Shorts. 9:16 only.
              </Reveal>
            </header>

            <Reveal delay={90}>
              <IrisGate />
            </Reveal>
          </div>
        </section>

        <section className="border-t border-border bg-surface px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto w-full max-w-7xl">
            <Reveal as="p" variant="wipe" className="vf-kicker">
              What you get
            </Reveal>
            <SplitText
              as="h2"
              text="One take in, one finished short out."
              className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-text-primary md:text-5xl"
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((item, index) => (
                <Reveal key={item.title} delay={index * 60}>
                  <article className="vf-card h-full p-6">
                    <h3 className="text-lg font-bold text-text-primary">{item.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-text-secondary">{item.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <Reveal as="p" variant="wipe" className="vf-kicker">
                What you need
              </Reveal>
              <SplitText
                as="h2"
                text="Four things, then it runs offline."
                className="mt-4 text-3xl font-bold tracking-tight text-text-primary md:text-5xl"
              />
              <Reveal as="p" delay={80} className="mt-5 text-base leading-7 text-text-secondary">
                Setup downloads about 1.5 GB of free tools once: the speech model, the cut-out
                model and the renderer. After that a video is built locally.
              </Reveal>
            </div>

            <div className="grid gap-6">
              <Reveal>
                <div className="vf-card p-6">
                  <ul className="grid gap-3 text-base text-text-secondary">
                    {requirements.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm leading-6 text-text-muted">
                    Verified on Windows 11. The package says it was tested on macOS. Linux has not been run.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={80}>
                <div className="vf-card p-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-text-muted">
                    Runs in
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {tools.map((tool) => (
                      <li key={tool} className="vf-chip">
                        {tool}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm leading-6 text-text-muted">
                    MIT licence. The fonts, models and libraries inside keep their own licences.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface px-6 py-24 md:px-12 md:py-28">
          <div className="mx-auto w-full max-w-7xl">
            <Reveal as="p" variant="wipe" className="vf-kicker">
              How it works
            </Reveal>
            <SplitText
              as="h2"
              text="Three steps to the first short."
              className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-text-primary md:text-5xl"
            />
            <ol className="mt-12 grid gap-6 lg:grid-cols-3">
              {steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 70} as="li">
                  <div className="vf-card h-full p-6">
                    <p className="text-sm font-bold text-primary-light">0{index + 1}</p>
                    <h3 className="mt-3 text-lg font-bold text-text-primary">{step.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-text-secondary">{step.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

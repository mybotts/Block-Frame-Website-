import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import BriefBuilder from "@/components/BriefBuilder";
import Reveal, { SplitText } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Video Editing Brief and Quote",
  description:
    "Build your video editing brief in a minute and send it as a quote request. Short-form, ads, long-form and motion graphics, scoped by type, length and deadline, with turnaround from 24 hours.",
  alternates: {
    canonical: "https://www.blockframe.cloud/brief",
  },
  openGraph: {
    title: "Video Editing Brief and Quote | BlockFrame Labs",
    description:
      "Pick a few choices and get an editable scope summary, a direction and examples that fit, ready to send as a quote request.",
    url: "https://www.blockframe.cloud/brief",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "BlockFrame Labs brief builder" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Video Editing Brief and Quote | BlockFrame Labs",
    description:
      "Pick a few choices and get an editable scope summary, a direction and examples that fit, ready to send as a quote request.",
    images: ["/images/og-preview.png"],
  },
};

export default function BriefPage() {
  return (
    <>
      <Navigation />
      <main id="main-content" className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-12 md:pt-40">
        <header className="max-w-3xl">
          <Reveal as="p" variant="wipe" className="vf-kicker">
            Brief builder
          </Reveal>
          <SplitText
            as="h1"
            text="Write the brief in a minute."
            className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
          />
          <Reveal as="p" delay={120} className="mt-6 text-lg leading-8 text-text-secondary">
            Pick a few choices and this page turns them into a scope summary you can edit, with a
            direction and examples that fit. Send it as your quote request when it reads right.
          </Reveal>
        </header>
        <div className="mt-12">
          <BriefBuilder />
        </div>
      </main>
      <Footer />
    </>
  );
}

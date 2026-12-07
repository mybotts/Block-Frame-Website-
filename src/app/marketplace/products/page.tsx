import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Catalog from "@/components/Catalog";
import Reveal, { SplitText } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products and skills",
  description:
    "Products and skills from BlockFrame Labs. Filter by free, free trial, new, and paid.",
  alternates: {
    canonical: "https://www.blockframe.cloud/marketplace/products",
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "Products and skills | BlockFrame Labs",
    description:
      "Products and skills from BlockFrame Labs. AI systems, Blog OS, Voice Agent, and Social Agent.",
    url: "https://www.blockframe.cloud/marketplace/products",
    siteName: "BlockFrame Labs",
    images: [{ url: "/images/og-preview.png", width: 1200, height: 630, alt: "BlockFrame Labs Products & Skills" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Products and skills | BlockFrame Labs",
    description:
      "Products and skills from BlockFrame Labs. AI systems, Blog OS, Voice Agent, and Social Agent.",
    images: ["/images/og-preview.png"],
  },
};

export default function MarketplaceProductsPage() {
  return (
    <>
      <Navigation />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-12 md:pt-40"
      >
        <header className="max-w-3xl">
          <Reveal as="p" variant="wipe" className="vf-kicker">
            Products and skills
          </Reveal>
          <SplitText
            as="h1"
            text="Products and skills, in one place."
            className="mt-4 text-5xl font-extrabold tracking-tight text-text-primary md:text-6xl"
          />
          <Reveal as="p" className="mt-6 text-lg leading-8 text-text-secondary">
            Two sections. Products are systems we build and run with you. Skills are
            reusable pieces you can drop into your own stack. Filter by free, free trial,
            new, or paid.
          </Reveal>
          <nav aria-label="Sections" className="mt-8 flex flex-wrap gap-3">
            <a href="#products" className="vf-chip">
              Products
            </a>
            <a href="#skills" className="vf-chip">
              Skills
            </a>
          </nav>
        </header>

        <Catalog />
      </main>

      <Footer />
    </>
  );
}

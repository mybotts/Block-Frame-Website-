"use client";

import Image from "next/image";
import Link from "next/link";
import QuoteModal from "@/components/QuoteModal";
import EmailLink from "@/components/EmailLink";

const calendlyHref = "https://calendly.com/blockframemedia/30min";

const columns = [
  [
    { label: "Work", href: "/work" },
    { label: "Long-form", href: "/work#long-form" },
    { label: "Short-form", href: "/work#short-form" },
    { label: "Ads", href: "/work#ads" },
    { label: "Motion graphics", href: "/work#motion-graphics" },
    { label: "Motion design", href: "/motion-design" },
    { label: "Case briefs", href: "/work/case-studies" },
    { label: "Process", href: "/#process" },
  ],
  [
    { label: "Products & skills", href: "/marketplace/products" },
    { label: "Voice agent", href: "/marketplace/products/voice-agent-24-7" },
    { label: "Blog OS", href: "/marketplace/products/blog-os-automated-notion-cms" },
    { label: "Proposal-led outreach", href: "/marketplace/products/proposal-led-agentic-outreach" },
    { label: "Social agent", href: "/marketplace/products/social-agent-multi-platform" },
    { label: "AI systems and services", href: "/services/ai-systems" },
    { label: "Web and app engineering", href: "/services/web-apps" },
  ],
  [
    { label: "Blogs", href: "/blogs" },
    { label: "Guides", href: "/blogs/category/guides" },
    { label: "Videos", href: "/videos" },
    { label: "AI News", href: "/ai-news" },
    { label: "Contact & FAQ", href: "/contact" },
    { label: "Brief builder", href: "/brief" },
  ],
];

const socialLinks = [
  { label: "X", href: "https://x.com/blockframelabs" },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@blockframe_labs?_r=1&_t=ZN-96Et1Hif4j8",
  },
  { label: "YouTube", href: "https://youtube.com/@blockframelabs?si=Z2MnWDopzMohKjXd" },
  {
    label: "Instagram",
    href: "https://www.instagram.com/blockframe_labs?igsh=MWtwYWQycHR3cXJlYw==",
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-border bg-background px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="vf-kicker">Next step</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-text-primary md:text-5xl">
              Ready to start?
            </h2>
            <EmailLink
              href="mailto:contact@blockframe.cloud"
              className="mt-5 inline-block break-all text-xl font-bold text-primary-light transition hover:opacity-80 md:text-3xl"
              innerHtml="contact@blockframe.cloud"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <QuoteModal />
            <a
              href={calendlyHref}
              target="_blank"
              rel="noopener noreferrer"
              className="vf-btn-ghost whitespace-nowrap"
            >
              Book 30 minutes
            </a>
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-border pt-10 lg:grid-cols-[1.1fr_2fr]">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-lg bg-surface p-2">
                <Image
                  src="/images/logo.png"
                  alt="BlockFrame Labs"
                  fill
                  className="object-contain p-1"
                  sizes="44px"
                />
              </div>
              <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-text-primary">
                BlockFrame Labs
              </span>
            </Link>
            <p className="mt-5 text-sm leading-6 text-text-secondary">
              A video editing agency. Long-form, short-form, ads, and motion graphics, cut for the person
              who has to watch them.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {columns.map((column, index) => (
              <ul key={index} className="flex flex-col gap-3">
                {column.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="footer-link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 text-xs text-text-muted md:flex-row md:items-center md:justify-between">
          <span>&copy; {new Date().getFullYear()} BlockFrame Labs</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                {link.label}
              </a>
            ))}
            <Link href="/portfolio" className="footer-link">
              Portfolio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

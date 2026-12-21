"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import QuoteModal from "@/components/QuoteModal";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Products & skills", href: "/marketplace/products" },
  { label: "Blogs", href: "/blogs" },
  { label: "Brief builder", href: "/brief" },
];

const menuGroups = [
  {
    title: "Video",
    links: [
      { label: "Work", href: "/work" },
      { label: "Motion design", href: "/motion-design" },
      { label: "Brief builder", href: "/brief" },
      { label: "Case studies", href: "/work/case-studies" },
      { label: "Long-form", href: "/work#long-form" },
      { label: "Short-form", href: "/work#short-form" },
      { label: "Ads", href: "/work#ads" },
      { label: "Motion graphics", href: "/work#motion-graphics" },
      { label: "Process", href: "/#process" },
    ],
  },
  {
    title: "Studio",
    links: [
      { label: "Products & skills", href: "/marketplace/products" },
      { label: "AI systems and services", href: "/services/ai-systems" },
      { label: "Web and app engineering", href: "/services/web-apps" },
      { label: "Voice agent", href: "/marketplace/products/voice-agent-24-7" },
    ],
  },
  {
    title: "Read and watch",
    links: [
      { label: "Blogs", href: "/blogs" },
      { label: "Guides", href: "/blogs/category/guides" },
      { label: "Videos", href: "/videos" },
      { label: "AI News", href: "/ai-news" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact & FAQ", href: "/contact" },
      { label: "Portfolio", href: "/portfolio" },
    ],
  },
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

function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/blogs") {
    return (
      pathname === "/blogs" ||
      pathname.startsWith("/blog/") ||
      pathname.startsWith("/blogs/category/") ||
      pathname.startsWith("/post/")
    );
  }
  if (href === "/marketplace/products") return pathname.startsWith("/marketplace");
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  // Past the first screenful the bar drops to the logo and the menu button.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <>
      {/* Skip to content link */}
      <a
        href="#main-content"
        className="sr-only"
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        Skip to main content
      </a>

      <nav
        className={"site-nav fixed left-0 right-0 top-0 z-50 bg-nav-bg backdrop-blur-xl" + (scrolled ? " is-scrolled" : "")}
        aria-label="Main navigation"
      >
        <div className="nav-inner mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-3 px-4 min-[420px]:px-6 lg:px-12">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="nav-logo relative h-10 w-10 overflow-hidden rounded-lg bg-surface p-1">
              <Image
                src="/images/logo.png"
                alt="BlockFrame Labs Logo"
                fill
                className="object-contain p-1"
                priority
                sizes="40px"
              />
            </div>
            <span className="nav-brand-text whitespace-nowrap text-base font-semibold tracking-tight text-text-primary transition-colors group-hover:text-primary-light">
              BlockFrame Labs
            </span>
          </Link>

          <div className="nav-links hidden items-center gap-4 md:flex lg:gap-8">
            {navItems.map((item) => {
              const active = isActive(item.href, pathname);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={"nav-link whitespace-nowrap" + (item.href === "/brief" ? " nav-brief" : "") + (active ? " is-active" : "")}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link href="/brief" className="hidden text-sm font-semibold text-primary-light min-[380px]:inline md:hidden">Brief</Link>
            <span className="nav-theme inline-flex">
              <ThemeToggle />
            </span>
            <button
              type="button"
              className="nav-menu inline-flex h-11 w-11 items-center justify-center text-text-secondary transition hover:text-text-primary"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 7h16M4 12h16M4 17h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <>
          <button
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md"
            onClick={closeMenu}
            aria-label="Close menu backdrop"
            tabIndex={-1}
          />
          <aside
            className="fixed inset-y-0 right-0 z-50 flex w-[26rem] max-w-[90vw] flex-col overflow-y-auto border-l border-card-border bg-background p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">
                Menu
              </span>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center text-text-secondary transition hover:text-text-primary"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <span aria-hidden="true" className="text-2xl leading-none">
                  &times;
                </span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-b border-card-border pb-5 md:hidden">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href, pathname) ? "page" : undefined}
                  className="flex min-h-11 items-center text-sm font-semibold text-text-primary hover:text-primary-light aria-[current=page]:text-primary-light"
                  onClick={closeMenu}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-8 md:mt-10">
              {menuGroups.map((group) => (
                <div key={group.title}>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
                    {group.title}
                  </p>
                  <div className="mt-4 flex flex-col gap-3">
                    {group.links.map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        className={"text-lg font-medium text-text-primary transition hover:text-primary-light" +
                          (navItems.some((item) => item.href === link.href) ? " hidden md:inline" : "")}
                        onClick={closeMenu}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 border-t border-border pt-6">
              <div className="flex flex-wrap gap-x-5 gap-y-2">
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
              </div>
              <div className="mt-6 flex items-center gap-3">
                <ThemeToggle />
                <span className="text-sm text-text-secondary">Light or dark</span>
              </div>
              <QuoteModal className="vf-btn mt-6 w-full" onOpen={closeMenu} />
            </div>
          </aside>
        </>
      )}
    </>
  );
}

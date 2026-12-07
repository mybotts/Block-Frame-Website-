import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "BlockFrame Labs | Architecting Autonomy",
    template: "%s | BlockFrame Labs",
  },
  description:
    "We build AI systems and services, web platforms, and content services. BlockFrame Labs deploys practical automation for teams that need results, not experiments.",
  keywords: [
    "AI Systems",
    "AI Automation",
    "OpenClaw",
    "LLM Systems",
    "Next.js",
    "Agency",
    "Automation Services",
    "Blog OS",
    "Notion CMS Automation",
  ],
  authors: [{ name: "BlockFrame Labs" }],
  metadataBase: new URL("https://www.blockframe.cloud"),
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
    other: [
      { rel: "icon", type: "image/png", sizes: "32x32", url: "/images/logo.png" }
    ]
  },
  alternates: {
    types: {
      "application/rss+xml": "https://www.blockframe.cloud/feed.xml",
    },
  },
  openGraph: {
    title: "BlockFrame Labs | Architecting Autonomy",
    description:
      "Practical AI systems and services and web engineering. We build automation services, support workflows, web platforms, and content systems with reliable pricing.",
    url: "https://blockframe.cloud",
    siteName: "BlockFrame Labs",
    images: [
      {
        url: "/images/og-preview.png",
        width: 1200,
        height: 630,
        alt: "BlockFrame Labs - Advanced AI Engineering"
      }
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BlockFrame Labs | Architecting Autonomy",
    description:
      "Practical AI systems and services, automation, and web engineering. Reliable pricing. Real execution.",
    images: ["/images/og-preview.png"],
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BlockFrame Labs",
    url: "https://www.blockframe.cloud",
    logo: "https://www.blockframe.cloud/images/logo.png",
    sameAs: [
      "https://x.com/blockframelabs",
      "https://linkedin.com/company/blockframelabs",
      "https://github.com/blockframelabs"
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "contact@blockframe.cloud",
      contactType: "customer service"
    },
    foundingDate: "2023",
    founder: {
      "@type": "Person",
      name: "Sergeo"
    },
    employeeCount: "2-10",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Blockframe Labs Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Systems Deployment"
          }
        }
      ]
    }
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "BlockFrame Labs",
    url: "https://www.blockframe.cloud"
  };

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${lora.variable}`}>
      <head>
        {/* Marks the document as script-enabled before first paint, so scroll-reveal CSS only hides text when JS can reveal it. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />

        {/* Resource Hints for Analytics & Performance */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />

        {/* Google tag (gtag.js) */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-26F8JQCTL7"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-26F8JQCTL7');`,
          }}
        />

        {/* Umami Analytics (Self-Hosted Private Analytics) */}
        <script
          defer
          src="https://analytics.blockframe.cloud/script.js"
          data-website-id="50e20ba0-977a-49f9-bb0e-bacd3c81122a"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          src="/widget.js"
          data-tenant-id="ece0006a-670e-4888-b8ea-f1a95013a03c"
          async
        />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

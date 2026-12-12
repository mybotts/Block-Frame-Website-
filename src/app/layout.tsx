import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import "./film.css";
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
    default: "BlockFrame Labs | Video Editing Studio",
    template: "%s | BlockFrame Labs",
  },
  description:
    "BlockFrame Labs is a video editing studio. Long-form, short-form, ads, and motion graphics, alongside practical AI systems and web engineering.",
  keywords: [
    "Video editing studio",
    "Long-form video editing",
    "Short-form video editing",
    "DTC video ads",
    "Motion graphics",
    "AI systems and services",
    "Blog OS",
    "Notion CMS Automation",
    "Web engineering",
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
    title: "BlockFrame Labs | Video Editing Studio",
    description:
      "One offer, four lanes. Long-form, short-form, ads, and motion graphics, built to hold attention and move the viewer to the next step.",
    url: "https://www.blockframe.cloud",
    siteName: "BlockFrame Labs",
    images: [
      {
        url: "/images/og-preview.png",
        width: 1200,
        height: 630,
        alt: "BlockFrame Labs - Video Editing Studio"
      }
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BlockFrame Labs | Video Editing Studio",
    description:
      "One offer, four lanes. Long-form, short-form, ads, and motion graphics, built to hold attention and move the viewer to the next step.",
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
    "@id": "https://www.blockframe.cloud/#organization",
    name: "BlockFrame Labs",
    description:
      "Video editing studio for long-form, short-form, ads, and motion graphics, cut to hold attention and move the viewer to the next step.",
    url: "https://www.blockframe.cloud",
    logo: "https://www.blockframe.cloud/images/logo.png",
    email: "contact@blockframe.cloud",
    sameAs: [
      "https://x.com/blockframelabs",
      "https://youtube.com/@blockframelabs",
      "https://www.tiktok.com/@blockframe_labs",
      "https://www.instagram.com/blockframe_labs"
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "contact@blockframe.cloud",
      contactType: "customer service"
    },
    foundingDate: "2023",
    founder: {
      "@type": "Person",
      name: "Sergeo Ndonwi"
    },
    knowsAbout: [
      "Video editing",
      "Long-form video",
      "Short-form video",
      "DTC ads",
      "Motion graphics",
      "AI systems and services",
      "Web engineering"
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "BlockFrame Labs Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Video Editing Studio"
          }
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Systems Deployment"
          }
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Web & App Engineering"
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
      </head>
      <body className="antialiased">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

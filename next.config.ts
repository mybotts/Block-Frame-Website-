import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dead slug links that still get hits: send them to the index pages
  // instead of a 404.
  async redirects() {
    return [
      { source: "/blog/null", destination: "/blogs", permanent: true },
      { source: "/marketplace/null", destination: "/marketplace/products", permanent: true },
      {
        source: "/marketplace/products/null",
        destination: "/marketplace/products",
        permanent: true,
      },
      // Genome post retitled in Notion: old slug now points to the new one.
      {
        source: "/blog/why-ai-struggles-with-the-human-genomes-messy-reality",
        destination: "/blog/why-ai-still-fails-on-real-genomes-after-alphafold",
        permanent: true,
      },
      // Studio-grade guide lives with "for free" in the slug; the shorter
      // URL still gets hits and 404s.
      {
        source: "/blog/how-to-make-a-short-that-looks-studio-grade",
        destination: "/blog/how-to-make-a-short-that-looks-studio-grade-for-free",
        permanent: true,
      },
      // Fable 5 router post is gone from Notion but still earns search
      // impressions; send that traffic to the model routing guide.
      {
        source: "/blog/fable-5-did-not-get-weaker-the-router-got-quieter",
        destination: "/blog/model-routing-is-a-pricing-decision-wearing-a-classifier",
        permanent: true,
      },
      // Guide slugs are truncated at 80 characters when generated, but
      // links built from full titles still arrive and 404 (75 hits in the
      // Dec 19 to 25 week). Send them to the live truncated slugs.
      {
        source:
          "/blog/build-a-python-agent-with-real-tools-then-feed-it-live-weather-from-your-own-mcp-server",
        destination:
          "/blog/build-a-python-agent-with-real-tools-then-feed-it-live-weather-from-your-own-mcp",
        permanent: true,
      },
      {
        source:
          "/blog/build-a-24-7-ai-voice-agent-that-answers-your-phone-and-books-meetings-the-booking-breaks-on-one-setting",
        destination:
          "/blog/build-a-247-ai-voice-agent-that-answers-your-phone-and-books-meetings-the-bookin",
        permanent: true,
      },
    ];
  },
  images: {
    // Allow local images from public/images
    unoptimized: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "notion.so",
      },
      {
        protocol: "https",
        hostname: "www.notion.so",
      },
      {
        protocol: "https",
        hostname: "cdn.notion.so",
      },
    ],
  },
};

export default nextConfig;

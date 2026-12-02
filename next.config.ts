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

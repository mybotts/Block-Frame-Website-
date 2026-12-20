import { MetadataRoute } from "next";
import { getApprovedPosts, getCategorySummary } from "@/lib/blogData";
import { postPath } from "@/lib/slug";
import { samplePosts } from "@/lib/data";
import { services } from "@/lib/data";
import { videoServices } from "@/lib/videoServices";
import { marketplaceProducts } from "@/lib/data";

// Generated on demand, not at build time. Without this, Next.js freezes
// the sitemap at the last deploy and posts published after that never
// appear in it.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.blockframe.cloud";

  // Static routes (including top-priority portfolio)
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/work",
    "/motion-design",
    "/brief",
    "/work/case-studies",
    "/portfolio",
    "/blogs",
    "/videos",
    "/marketplace/products",
    "/contact",
    "/ai-news",
    "/guides",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString().split("T")[0],
    changeFrequency:
      route === "" || route === "/portfolio"
        ? ("daily" as const)
        : route === "/blogs" || route === "/ai-news"
          ? ("daily" as const)
          : ("weekly" as const),
    priority:
      route === ""
        ? 1.0
        : route === "/work"
          ? 0.95
          : route === "/motion-design" || route === "/brief" || route === "/work/case-studies"
            ? 0.85
            : route === "/portfolio"
            ? 0.9
          : route === "/blogs" || route === "/ai-news"
            ? 0.8
            : 0.7,
  }));

  // Service routes
  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((s) => !s.image.includes("placeholder"))
    .map((service) => ({
      url: `${baseUrl}/services/${service.id}`,
      lastModified: new Date().toISOString().split("T")[0],
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  // Video editing service pages
  const videoServiceRoutes: MetadataRoute.Sitemap = videoServices.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: new Date().toISOString().split("T")[0],
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  // Live posts (slug URLs) + category pages from Notion
  let notionPosts: MetadataRoute.Sitemap = [];
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const posts = await getApprovedPosts();
    notionPosts = posts.map((post) => ({
      url: `${baseUrl}${postPath(post.title, post.id)}`,
      lastModified: new Date(post.updatedAt || post.date).toISOString().split("T")[0],
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
    categoryRoutes = (await getCategorySummary()).map((c) => ({
      url: `${baseUrl}/blogs/category/${c.slug}`,
      lastModified: new Date().toISOString().split("T")[0],
      changeFrequency: "daily" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("Failed to fetch Notion posts for sitemap:", error);
  }

  // Fallback sample posts (only if Notion fetch failed)
  const sampleRoutes: MetadataRoute.Sitemap =
    notionPosts.length === 0
      ? samplePosts
          .filter((post) => post.status === "approved")
          .map((post) => ({
            url: `${baseUrl}${postPath(post.title, post.id)}`,
            lastModified: new Date(post.date).toISOString().split("T")[0],
            changeFrequency: "monthly" as const,
            priority: 0.6,
          }))
      : [];

  // Marketplace product routes
  const productRoutes: MetadataRoute.Sitemap = marketplaceProducts.map((product) => ({
    url: `${baseUrl}/marketplace/products/${product.id}`,
    lastModified: new Date().toISOString().split("T")[0],
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...serviceRoutes,
    ...videoServiceRoutes,
    ...notionPosts,
    ...sampleRoutes,
    ...productRoutes,
  ];
}

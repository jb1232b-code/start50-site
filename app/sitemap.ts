import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { posts } from "@/lib/content/posts";
import { getCategories, getProductParams } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const routes = [
    "",
    "/build",
    "/pricing",
    "/templates",
    "/how-it-works",
    "/about",
    "/contact",
    "/faq",
    "/help",
    "/partners",
    "/resources",
    "/resources/customer-stories",
    "/marketplace",
    ...getCategories().map((c) => `/marketplace/${c.slug}`),
    ...getProductParams().map((p) => `/marketplace/${p.category}/${p.slug}`),
    "/solutions/entrepreneurs",
    "/solutions/sme",
    "/solutions/enterprise",
    "/solutions/agencies",
    "/legal/terms",
    "/legal/privacy",
    "/legal/refunds",
    "/legal/acceptable-use",
    "/legal/domain-terms",
    "/legal/cookies",
    ...posts.map((p) => `/resources/${p.slug}`),
  ];
  const now = new Date();
  return routes.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}

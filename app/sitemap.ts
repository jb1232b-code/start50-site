import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const routes = [
    "",
    "/start",
    "/pricing",
    "/templates",
    "/how-it-works",
    "/about",
    "/contact",
    "/faq",
    "/marketplace",
    "/marketplace/launch",
    "/marketplace/apps",
    "/marketplace/commerce",
    "/marketplace/growth",
    "/marketplace/content",
    "/marketplace/design",
    "/marketplace/test",
    "/marketplace/automate",
    "/marketplace/domains",
    "/solutions/entrepreneurs",
    "/solutions/sme",
    "/solutions/enterprise",
    "/solutions/agencies",
    "/legal/terms",
    "/legal/privacy",
    "/legal/refunds",
    "/legal/acceptable-use",
  ];
  const now = new Date();
  return routes.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}

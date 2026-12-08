import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { work } from "@/content/work";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/resume", ...work.map((w) => `/work/${w.slug}`)].map((path) => ({ url: `${profile.site}${path}` }));
}

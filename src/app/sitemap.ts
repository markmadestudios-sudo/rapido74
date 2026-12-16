import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["/", "/privacidad/", "/terminos/"].map((p) => ({ url: `${site.url}${p}`, lastModified: now, changeFrequency: p === "/" ? "monthly" : "yearly", priority: p === "/" ? 1 : 0.3 }));
}

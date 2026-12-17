import type { MetadataRoute } from "next";
import { services, site } from "@/lib/site";
import { serviceHref } from "@/lib/servicePages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const main = ["/", ...services.map((s) => serviceHref(s.id))];
  return [...main, "/privacidad/", "/terminos/"].map((p) => ({ url: `${site.url}${p}`, lastModified: now, changeFrequency: main.includes(p) ? "monthly" : "yearly", priority: p === "/" ? 1 : main.includes(p) ? 0.8 : 0.3 }));
}

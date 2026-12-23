import type { MetadataRoute } from "next";
import { indexable, origen } from "@/lib/sitio";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (!indexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/panel", "/api"] },
    sitemap: `${origen()}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";

const SITE = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://samba-da-gente.vercel.app");

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE.toString(), lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}

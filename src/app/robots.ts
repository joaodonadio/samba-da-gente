import type { MetadataRoute } from "next";

const SITE = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://samba-da-gente.vercel.app");

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", SITE).toString() };
}

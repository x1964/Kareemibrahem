import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kareem-ibrahem.vercel.app").replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/projects`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/start`, changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

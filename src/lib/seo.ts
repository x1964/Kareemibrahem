import type { Metadata } from "next";
import type { Project } from "@/data/projects";
import { site } from "./site";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://kareem-ibrahem.vercel.app"
).replace(/\/+$/, "");

const DEFAULT_OG_IMAGE = "/images/og-image.png";

type SocialImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  /** Title used for social cards when it differs from the document title. */
  socialTitle?: string;
  keywords?: string[];
  /** Page-specific social image (defaults to the site-wide card). */
  image?: SocialImage;
};

/** Builds page-specific document, Open Graph, and Twitter metadata. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  socialTitle,
  keywords,
  image,
}: PageMetadataInput): Metadata {
  const cardTitle = socialTitle ?? `${title} — ${site.name}`;
  const cardImage: SocialImage = image ?? {
    url: DEFAULT_OG_IMAGE,
    width: 1200,
    height: 630,
  };
  const cardImageAlt = cardImage.alt ?? cardTitle;

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: site.name,
      locale: "ar_EG",
      title: cardTitle,
      description,
      images: [{ ...cardImage, alt: cardImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: cardTitle,
      description,
      images: [cardImage.url],
    },
  };
}

/** Site-wide structured data: the portfolio website and its author. */
export function siteJsonLd(): Record<string, unknown> {
  const personId = `${SITE_URL}/#person`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: site.name,
        description: site.description,
        inLanguage: ["ar", "en"],
        publisher: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: site.name,
        alternateName: "كريم إبراهيم",
        url: `${SITE_URL}/`,
        image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        jobTitle: site.role,
        description: site.description,
        email: `mailto:${site.email}`,
        telephone: site.phone,
        address: { "@type": "PostalAddress", addressCountry: "EG" },
        sameAs: [site.linkedin, site.github, site.instagram, site.facebook],
        knowsAbout: [
          "Full-Stack Development",
          "Next.js",
          "React",
          "TypeScript",
          "SaaS",
          "AI Integration",
          "Web Applications",
        ],
      },
    ],
  };
}

/** Structured data for a single project case study, including breadcrumbs. */
export function projectJsonLd(project: Project): Record<string, unknown> {
  const url = `${SITE_URL}/projects/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#case-study`,
        url,
        name: `${project.name} — Case Study`,
        headline: `${project.name} — ${project.tagline}`,
        description: project.description,
        image: `${SITE_URL}${project.image ?? DEFAULT_OG_IMAGE}`,
        creator: { "@id": `${SITE_URL}/#person` },
        keywords: project.tech.join(", "),
        inLanguage: ["ar", "en"],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE_URL}/projects` },
          { "@type": "ListItem", position: 3, name: project.name, item: url },
        ],
      },
    ],
  };
}

/** Structured data for the projects index: an ordered list of case studies. */
export function projectsJsonLd(projects: Project[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/projects#collection`,
    url: `${SITE_URL}/projects`,
    name: `Projects — ${site.name}`,
    description:
      "Selected projects by Kareem Ibrahem — client work, AI-powered products, and community platforms, each taken from idea to deployed product.",
    inLanguage: ["ar", "en"],
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#person` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/projects/${project.slug}`,
        name: project.name,
      })),
    },
  };
}

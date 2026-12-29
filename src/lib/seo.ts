import type { Metadata } from "next";
import { site } from "./site";

const OG_IMAGE = "/images/og-image.png";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  /** Title used for social cards when it differs from the document title. */
  socialTitle?: string;
};

/** Builds page-specific document, Open Graph, and Twitter metadata. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  socialTitle,
}: PageMetadataInput): Metadata {
  const cardTitle = socialTitle ?? `${title} — ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: site.name,
      locale: "ar_EG",
      title: cardTitle,
      description,
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: cardTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: cardTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}

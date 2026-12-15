import type { Metadata } from "next";
import { SITE_URL } from "./constants";

interface BuildPageMetadataOptions {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  absoluteTitle?: boolean;
}

/**
 * Generates consistent Next.js Metadata across all pages so child routes
 * never accidentally drop Open Graph images or Twitter cards from RootLayout.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  absoluteTitle = false,
}: BuildPageMetadataOptions): Metadata {
  const normalizedPath = path === "/" ? "/" : `/${path.replace(/^\/+/, "")}`;
  const fullUrl = normalizedPath === "/" ? SITE_URL : `${SITE_URL}${normalizedPath}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      type,
      locale: "en_US",
      siteName: "IgWorld",
      title,
      description,
      url: fullUrl,
      images: [
        {
          url: "/social-preview.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/social-preview.png"],
    },
  };
}

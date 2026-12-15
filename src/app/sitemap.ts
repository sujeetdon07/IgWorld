import type { MetadataRoute } from "next";
import { CONTENT_UPDATED, GUIDE_PAGES, SITE_URL, TOOLS, LEGAL_PAGES } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL + "/", lastModified: CONTENT_UPDATED },
    ...Object.values(TOOLS).map(({ slug }) => ({
      url: SITE_URL + "/" + slug,
      lastModified: CONTENT_UPDATED,
    })),
    ...[...GUIDE_PAGES, ...LEGAL_PAGES].map(({ slug }) => ({
      url: SITE_URL + "/" + slug,
    })),
  ];
}

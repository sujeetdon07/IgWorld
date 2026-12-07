import { MetadataRoute } from "next";
import { CONTENT_UPDATED, GUIDE_PAGES, SITE_URL, TOOLS, LEGAL_PAGES } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;
  const updated = new Date(CONTENT_UPDATED);

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: updated,
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];

  GUIDE_PAGES.forEach((page) => {
    routes.push({
      url: `${baseUrl}/${page.slug}`,
      lastModified: updated,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  });

  // Tool Pages
  Object.values(TOOLS).forEach((tool) => {
    routes.push({
      url: `${baseUrl}/${tool.slug}`,
      lastModified: updated,
      changeFrequency: "weekly",
      priority: 0.9,
    });
  });

  // Legal Pages
  LEGAL_PAGES.forEach((page) => {
    routes.push({
      url: `${baseUrl}/${page.slug}`,
      lastModified: updated,
      changeFrequency: "yearly",
      priority: 0.5,
    });
  });

  return routes;
}

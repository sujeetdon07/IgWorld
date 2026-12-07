import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";

interface StructuredDataProps {
  type: "website" | "tool";
  title: string;
  description: string;
  url: string;
  faqs?: { question: string; answer: string }[];
  howToSteps?: { step: number; title: string; instruction: string }[];
  featureList?: string[];
  keywords?: string[];
}

export function StructuredData({
  type,
  title,
  description,
  url,
  faqs,
  howToSteps,
  featureList,
  keywords,
}: StructuredDataProps) {
  const schemas: object[] = [];

  // WebSite & Organization Schema (Root / Layout)
  if (type === "website") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "IgWorld",
      alternateName: ["IgWorld Instagram Downloader", "IG Downloader", "Insta Downloader"],
      url: SITE_URL,
      inLanguage: "en",
      description,
      dateModified: CONTENT_UPDATED,
      publisher: { "@id": `${SITE_URL}/#organization` },
    });

    schemas.push({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "IgWorld",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
      description:
        "Free browser-based utility for saving public Instagram Reels, videos, photos, carousels, stories, highlights, and profile pictures without login.",
    });
  }

  // WebApplication + SoftwareApplication Schema for Tools
  if (type === "tool") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${url}#app`,
      name: title,
      applicationCategory: "UtilitiesApplication",
      applicationSubCategory: "Social Media Downloader",
      operatingSystem: "All (iOS, Android, Windows, macOS, Linux)",
      browserRequirements: "Requires JavaScript. Works in Safari, Chrome, Edge, and Firefox.",
      softwareRequirements: "Modern web browser with internet access",
      permissions: "No Instagram account login or special device permissions required",
      inLanguage: "en",
      url,
      description,
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      ...(featureList && featureList.length > 0 ? { featureList } : {}),
      ...(keywords && keywords.length > 0 ? { keywords: keywords.join(", ") } : {}),
      dateModified: CONTENT_UPDATED,
      publisher: { "@id": `${SITE_URL}/#organization` },
    });

    // Semantic BreadcrumbList Schema
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: title,
          item: url,
        },
      ],
    });
  }

  // HowTo Schema matching visible step-by-step instructions
  if (howToSteps && howToSteps.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How to use ${title}`,
      description,
      step: howToSteps.map((s) => ({
        "@type": "HowToStep",
        position: s.step,
        name: s.title,
        text: s.instruction,
      })),
    });
  }

  // FAQPage Schema (only when visible FAQ items are present)
  if (faqs && faqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}

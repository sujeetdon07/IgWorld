import Link from "next/link";
import { DownloaderForm } from "@/components/downloader/DownloaderForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

const TITLE = "Instagram Share Link Downloader — Convert /share/ Links to MP4 & JPG";
const DESCRIPTION =
  "Download public Instagram Reels and posts from new instagram.com/share/reel/ and /share/ copy links. IgWorld resolves the redirect automatically without login.";

export const metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/instagram-share-link-downloader",
  keywords: [
    "instagram share link downloader",
    "download instagram share reel link",
    "instagram.com/share/reel/ downloader",
    "instagram share link not working",
    "convert instagram share link to mp4",
  ],
});

const FAQS = [
  {
    question: "Why do instagram.com/share/ links fail in older downloaders?",
    answer:
      "The token inside instagram.com/share/reel/TOKEN or instagram.com/share/TOKEN is a redirect token, not the post's shortcode. Older downloaders treat that token as a shortcode and fail with 404. IgWorld follows the redirect server-side to find the real /reel/CODE or /p/CODE URL first.",
  },
  {
    question: "Do I need to remove ?igsh=... from the copied Instagram link?",
    answer:
      "No. IgWorld strips tracking parameters such as igsh, utm_source, and fbclid automatically before resolving the post.",
  },
  {
    question: "Can I paste the entire Share Sheet text from Instagram?",
    answer:
      "Yes. Even if your phone copies extra text around the URL, IgWorld extracts the Instagram link and unwraps l.instagram.com redirects automatically.",
  },
  {
    question: "Why did a /share/ link still say unavailable?",
    answer:
      "If the original Reel or post belongs to a private account or was deleted by the creator, the redirect has no public media to retrieve.",
  },
];

const ARTICLE_LD = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  inLanguage: "en",
  datePublished: CONTENT_UPDATED,
  dateModified: CONTENT_UPDATED,
  mainEntityOfPage: `${SITE_URL}/instagram-share-link-downloader`,
  author: { "@id": `${SITE_URL}/#organization` },
  publisher: { "@id": `${SITE_URL}/#organization` },
};

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Instagram Share Link Downloader",
      item: `${SITE_URL}/instagram-share-link-downloader`,
    },
  ],
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function ShareLinkDownloaderPage() {
  return (
    <div className="pb-16 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />

      <Breadcrumbs items={[{ label: "Share Link Downloader" }]} />

      <section className="px-4 sm:px-6 text-center max-w-[860px] mx-auto space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#e1306c]">
          Updated {CONTENT_UPDATED}
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
          Download Instagram <span className="gradient-text-insta">/share/</span> Links
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          When the Instagram mobile app copies an address starting with <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">instagram.com/share/</code>, IgWorld follows the redirect to the canonical Reel or Post and saves the original MP4 or JPG without login.
        </p>
        <div className="pt-4">
          <DownloaderForm
            toolType="reels"
            showTabs={false}
            placeholderText="Paste https://www.instagram.com/share/reel/... or /share/..."
          />
        </div>
      </section>

      <article className="max-w-[760px] mx-auto px-4 sm:px-6 space-y-6 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            How Instagram /share/ links work
          </h2>
          <p>
            Newer versions of the Instagram iOS and Android app generate temporary redirect links such as <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">instagram.com/share/reel/TOKEN</code>, <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">instagram.com/share/p/TOKEN</code>, or <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">instagram.com/share/TOKEN</code>. Because that token is not the media shortcode, pasting it directly into basic downloaders fails. IgWorld resolves the redirect server-side, removes <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">igsh</code> tracking tags, and fetches the public media file.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Share link formats accepted
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left text-xs sm:text-sm">
              <caption className="sr-only">Supported Instagram share link formats</caption>
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Copied URL</th>
                  <th className="px-3 py-2 font-semibold">Resolves To</th>
                  <th className="px-3 py-2 font-semibold">Output</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["instagram.com/share/reel/TOKEN", "/reel/CODE/", "MP4 video with audio"],
                  ["instagram.com/share/p/TOKEN", "/p/CODE/", "JPG photo or carousel"],
                  ["instagram.com/share/TOKEN", "/reel/CODE/ or /p/CODE/", "MP4 or JPG"],
                  ["l.instagram.com/?u=...", "Unwrapped target URL", "MP4 or JPG"],
                ].map(([copied, resolves, output]) => (
                  <tr key={copied} className="border-t border-[var(--border-subtle)]">
                    <td className="px-3 py-2 font-mono text-[11px] sm:text-xs text-[var(--text-primary)]">{copied}</td>
                    <td className="px-3 py-2 font-mono text-[11px] sm:text-xs">{resolves}</td>
                    <td className="px-3 py-2">{output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs sm:text-sm">
            Related tools:{" "}
            <Link href="/instagram-reels-downloader" className="text-[#e1306c] font-semibold hover:underline">
              Reels downloader
            </Link>
            {" · "}
            <Link href="/instagram-post-downloader" className="text-[#e1306c] font-semibold hover:underline">
              Photo &amp; Post downloader
            </Link>
            {" · "}
            <Link href="/how-to-download-instagram" className="text-[#e1306c] font-semibold hover:underline">
              Full Instagram download guide
            </Link>
          </p>
        </section>
      </article>

      <FaqAccordion
        items={FAQS}
        title="Instagram /share/ Link FAQ"
        subtitle="Answers about mobile Copy Link redirects and tracking parameters."
      />
    </div>
  );
}

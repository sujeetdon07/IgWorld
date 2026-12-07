import Link from "next/link";
import { DownloaderForm } from "@/components/downloader/DownloaderForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

const TITLE = "Instagram Downloader Without Login — Safe Browser Tool for Public Media";
const DESCRIPTION =
  "Download public Instagram Reels, videos, photos, carousels, and profile pictures without logging in. Learn what works anonymously, privacy boundaries, and why no-login tools are safer.";

export const metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/instagram-downloader-without-login",
  keywords: [
    "instagram downloader without login",
    "download instagram video no login",
    "safe instagram downloader",
    "instagram downloader no account",
    "is instagram downloader safe",
  ],
});

const FAQS = [
  {
    question: "Why should you never enter your Instagram password into a downloader?",
    answer:
      "Downloader apps or websites that ask you to sign in with Instagram can harvest credentials or trigger automated-activity restrictions on your account. IgWorld never asks for your username, password, or session cookies.",
  },
  {
    question: "What Instagram content can be downloaded without logging in?",
    answer:
      "Public Reels, feed videos, single photos, carousels, IGTV videos, public profile pictures (DP), and publicly exposed stories or highlights can be retrieved without signing in.",
  },
  {
    question: "Does IgWorld store downloaded videos or photos?",
    answer:
      "No. IgWorld resolves the public Instagram CDN URL and proxies the stream directly to your browser over HTTPS without storing media files permanently on disk.",
  },
  {
    question: "Can a no-login downloader access private Instagram accounts?",
    answer:
      "No. Any tool that claims to download private Instagram accounts without authorization is misleading. IgWorld only works with 100% public content.",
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
  mainEntityOfPage: `${SITE_URL}/instagram-downloader-without-login`,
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
      name: "Instagram Downloader Without Login",
      item: `${SITE_URL}/instagram-downloader-without-login`,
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

export default function DownloaderWithoutLoginPage() {
  return (
    <div className="pb-16 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />

      <Breadcrumbs items={[{ label: "No-Login Downloader" }]} />

      <section className="px-4 sm:px-6 text-center max-w-[860px] mx-auto space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#10b981]">
          Privacy-First • Updated {CONTENT_UPDATED}
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
          Instagram Downloader <span className="gradient-text-insta">Without Login</span>
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          Save public Instagram Reels, videos, photos, carousels, and profile pictures directly in your browser without creating an account, installing an app, or sharing your Instagram password.
        </p>
        <div className="pt-4">
          <DownloaderForm toolType="reels" showTabs={true} />
        </div>
      </section>

      <article className="max-w-[760px] mx-auto px-4 sm:px-6 space-y-6 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            What works without signing in vs. what is blocked
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left text-xs sm:text-sm">
              <caption className="sr-only">Anonymous Instagram download availability</caption>
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Content</th>
                  <th className="px-3 py-2 font-semibold">No-Login Support</th>
                  <th className="px-3 py-2 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Public Reels & Videos", "Supported", "MP4 stream up to 300 MB"],
                  ["Public Photos & Posts", "Supported", "Original published JPG"],
                  ["Public Carousels", "Supported", "All slides exposed in public payload"],
                  ["Public Profile DP", "Supported", "Up to 1080×1080 when exposed"],
                  ["Public Stories & Highlights", "Best-effort", "Depends on Instagram public endpoints (24h limit for Stories)"],
                  ["Private Accounts", "Not supported", "Blocked to respect account privacy"],
                ].map(([content, support, notes]) => (
                  <tr key={content} className="border-t border-[var(--border-subtle)]">
                    <td className="px-3 py-2 font-medium text-[var(--text-primary)]">{content}</td>
                    <td className="px-3 py-2">{support}</td>
                    <td className="px-3 py-2">{notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs sm:text-sm">
            See also:{" "}
            <Link href="/privacy-policy" className="text-[#e1306c] font-semibold hover:underline">
              Privacy Policy
            </Link>
            {" · "}
            <Link href="/how-to-download-instagram" className="text-[#e1306c] font-semibold hover:underline">
              How to download Instagram
            </Link>
            {" · "}
            <Link href="/save-instagram-reels-to-iphone-camera-roll" className="text-[#e1306c] font-semibold hover:underline">
              iPhone Camera Roll guide
            </Link>
          </p>
        </section>
      </article>

      <FaqAccordion
        items={FAQS}
        title="No-Login Safety & Privacy FAQ"
        subtitle="How IgWorld works without Instagram credentials."
      />
    </div>
  );
}

import Link from "next/link";
import { DownloaderForm } from "@/components/downloader/DownloaderForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

const TITLE = "How to Save Instagram Reels to iPhone Camera Roll Without an App";
const DESCRIPTION =
  "Step-by-step guide to downloading public Instagram Reels in Safari on iPhone or iPad and saving the MP4 with audio straight to your Photos Camera Roll—no app or login.";

export const metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/save-instagram-reels-to-iphone-camera-roll",
  keywords: [
    "save instagram reels to iphone camera roll",
    "download instagram reels on iphone without app",
    "how to save ig reel to photos ios",
    "iphone safari instagram downloader",
    "save instagram video to camera roll",
  ],
});

const FAQS = [
  {
    question: "Where does Safari save a downloaded Reel on iPhone?",
    answer:
      "By default, iOS Safari saves MP4 downloads into the Files app inside iCloud Drive > Downloads or On My iPhone > Downloads. Open the MP4 in Files, tap the Share icon, and tap Save Video to move it into your Photos Camera Roll.",
  },
  {
    question: "Does the saved Reel keep its original audio on iPhone?",
    answer:
      "Yes. IgWorld serves the original MP4 video container published by Instagram, which includes the audio track when present.",
  },
  {
    question: "Do I need to install an App Store downloader or Shortcut?",
    answer:
      "No. Everything runs in Safari without installing third-party apps, Shortcuts, or entering your Instagram password.",
  },
  {
    question: "Can I save Reels from a private account on iPhone?",
    answer:
      "No. IgWorld only downloads publicly accessible Reels and does not bypass account privacy.",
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
  mainEntityOfPage: `${SITE_URL}/save-instagram-reels-to-iphone-camera-roll`,
  author: { "@id": `${SITE_URL}/#organization` },
  publisher: { "@id": `${SITE_URL}/#organization` },
};

const HOWTO_LD = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Save an Instagram Reel to iPhone Camera Roll",
  description: DESCRIPTION,
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Copy the Reel link",
      text: "Open Instagram on your iPhone, tap Share on a public Reel, and select Copy Link.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Download the MP4 in Safari",
      text: "Paste the link into IgWorld in Safari, tap Download, and tap Download MP4 Video.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Save Video to Photos",
      text: "Open the Files app > Downloads, open the MP4 file, tap the Share button, and choose Save Video to move it to Photos.",
    },
  ],
};

const BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Save Reels to iPhone Camera Roll",
      item: `${SITE_URL}/save-instagram-reels-to-iphone-camera-roll`,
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

export default function SaveReelsIphonePage() {
  return (
    <div className="pb-16 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(HOWTO_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />

      <Breadcrumbs items={[{ label: "Save Reels to iPhone Camera Roll" }]} />

      <section className="px-4 sm:px-6 text-center max-w-[860px] mx-auto space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#e1306c]">
          iOS Safari Guide • Updated {CONTENT_UPDATED}
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
          Save Instagram Reels to <span className="gradient-text-insta">iPhone Camera Roll</span>
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          Save any public Instagram Reel as an MP4 with audio directly in iOS Safari and move it to your Photos Camera Roll in seconds—no App Store apps or Instagram login required.
        </p>
        <div className="pt-4">
          <DownloaderForm
            toolType="reels"
            showTabs={false}
            placeholderText="Paste public Instagram Reel or /share/reel/ link"
          />
        </div>
      </section>

      <article className="max-w-[760px] mx-auto px-4 sm:px-6 space-y-6 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            3 Steps on iPhone &amp; iPad (Safari)
          </h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Open the Instagram app on your iPhone, tap the Share icon on a public Reel, and tap <strong>Copy Link</strong>.</li>
            <li>Open IgWorld in Safari, paste the link into the box above (works with both <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/reel/</code> and <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/reel/</code> links), tap <strong>Download</strong>, then tap <strong>Download MP4 Video</strong> and confirm <strong>Download</strong> in Safari.</li>
            <li>Tap the blue downward arrow in Safari&apos;s address bar (or open the Apple <strong>Files</strong> app &rarr; <strong>Downloads</strong>), open the saved <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">.mp4</code>, tap the <strong>Share</strong> icon in the corner, and choose <strong>Save Video</strong>. The Reel now appears in your Photos Camera Roll with audio.</li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Why avoid third-party iOS downloader apps?
          </h2>
          <p>
            Many App Store downloader apps either inject heavy video ads, break after Instagram updates, or ask you to log into Instagram inside an embedded web view—risking credential leaks or temporary account locks. Using Safari with IgWorld keeps your Instagram account completely disconnected.
          </p>
          <p className="text-xs sm:text-sm">
            Explore more:{" "}
            <Link href="/instagram-reels-downloader" className="text-[#e1306c] font-semibold hover:underline">
              Instagram Reels downloader
            </Link>
            {" · "}
            <Link href="/instagram-story-downloader" className="text-[#e1306c] font-semibold hover:underline">
              Story downloader
            </Link>
            {" · "}
            <Link href="/instagram-share-link-downloader" className="text-[#e1306c] font-semibold hover:underline">
              /share/ link guide
            </Link>
          </p>
        </section>
      </article>

      <FaqAccordion
        items={FAQS}
        title="iPhone Camera Roll Save FAQ"
        subtitle="Quick answers for saving Reels and videos on iOS Safari."
      />
    </div>
  );
}

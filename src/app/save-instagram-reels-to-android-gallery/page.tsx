import Link from "next/link";
import { DownloaderForm } from "@/components/downloader/DownloaderForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

const TITLE = "How to Save Instagram Reels to the Android Gallery Without an App";
const DESCRIPTION =
  "Download a public Instagram Reel in Chrome on Android and open the MP4 from Downloads in Google Photos or Samsung Gallery. No Play Store app and no Instagram login.";

export const metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/save-instagram-reels-to-android-gallery",
  keywords: [
    "save instagram reels to android gallery",
    "download instagram reels on android",
    "instagram video downloader chrome android",
    "save ig reel to google photos",
  ],
});

const FAQS = [
  {
    question: "Where does Chrome save an Instagram Reel on Android?",
    answer:
      "Chrome saves the MP4 in the Downloads folder. Open the download notification, or open Files (or My Files) and go to Downloads. Google Photos lists that folder under Library. It is not always copied into the Camera album until you save or move it.",
  },
  {
    question: "How do I put the Reel in Google Photos?",
    answer:
      "Open the MP4 from the Chrome download, tap Share, and choose Photos or Gallery. On Samsung phones, My Files can move the file from Downloads into DCIM or Movies so Gallery scans it.",
  },
  {
    question: "Does the Android download keep the audio?",
    answer:
      "Yes, when Instagram published an audio track. IgWorld sends the original MP4. It does not re-encode the video or add its own watermark.",
  },
  {
    question: "Do I need a Play Store downloader app?",
    answer:
      "No. Use Chrome or another Android browser. Do not install an app that asks you to log in to Instagram.",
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
  mainEntityOfPage: `${SITE_URL}/save-instagram-reels-to-android-gallery`,
  author: { "@id": `${SITE_URL}/#organization` },
  publisher: { "@id": `${SITE_URL}/#organization` },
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

export default function SaveReelsAndroidPage() {
  return (
    <article className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />
      <Breadcrumbs items={[{ label: "Save Reels on Android" }]} />

      <div className="max-w-[760px] mx-auto px-4 sm:px-6 space-y-8 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#e1306c]">Updated {CONTENT_UPDATED}</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            Save a public Instagram Reel to your Android gallery
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-primary)]">
            In Chrome, paste the Reel link on IgWorld and download the MP4. Android stores that file in Downloads. Open it from the download notification, then share it into Google Photos or your phone Gallery. You do not install an app or sign in to Instagram.
          </p>
        </header>

        <DownloaderForm toolType="reels" placeholderText="Paste an Instagram Reel or share link" showTabs={false} />

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">How do you download the Reel in Chrome?</h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>In the Instagram app, open the Reel, tap Share, and tap Copy link. A link that starts with instagram.com/share/ is fine.</li>
            <li>Open Chrome and paste the link into the box above, then tap Download.</li>
            <li>When Chrome finishes, tap the download notification. The file name ends in .mp4.</li>
            <li>Tap Share on the video and choose Photos, Gallery, or Save to device. On Samsung, you can also move the file from My Files &gt; Downloads into DCIM or Movies so Gallery scans it.</li>
          </ol>
          <p>
            iPhone uses a different path: Safari saves into the Files app, then Share &gt; Save Video. That walkthrough is on{" "}
            <Link href="/save-instagram-reels-to-iphone-camera-roll" className="text-[#e1306c] font-semibold hover:underline">
              save Reels to the iPhone Camera Roll
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Why is the video in Downloads instead of Camera?</h2>
          <p>
            Chrome is a browser download, not the camera app. Android puts browser files in Downloads. Google Photos usually shows that folder under Library. The main Camera album only includes files the phone scanned in DCIM. Sharing or moving the MP4 is the step that places it with your other videos.
          </p>
          <p>
            The file is the public MP4 Instagram published, including audio when the Reel has a soundtrack. Private Reels cannot be downloaded. Stories still disappear after 24 hours unless the owner saved them as a highlight, which Instagram describes on its{" "}
            <a href="https://help.instagram.com/1660923094227526" className="text-[#e1306c] font-semibold hover:underline" rel="noopener noreferrer">
              Stories help page
            </a>
            .
          </p>
        </section>
      </div>

      <FaqAccordion items={FAQS} title="Android download questions" subtitle="Where Chrome saves the MP4 and how it reaches the gallery." />
    </article>
  );
}

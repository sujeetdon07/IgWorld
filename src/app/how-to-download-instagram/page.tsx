import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";

const TITLE = "How to Download Instagram Reels, Posts, and Stories";
const DESCRIPTION =
  "Copy an Instagram link, including the new instagram.com/share/ links, paste it into IgWorld, and save the public MP4 or JPG. No login. Private posts are not downloaded.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/how-to-download-instagram" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/how-to-download-instagram",
    type: "article",
  },
};

const FAQS = [
  {
    question: "What does an Instagram share link look like?",
    answer:
      "The Instagram app often copies instagram.com/share/reel/TOKEN, instagram.com/share/p/TOKEN, or instagram.com/share/TOKEN. That token is not the post shortcode. It redirects to instagram.com/reel/CODE or instagram.com/p/CODE.",
  },
  {
    question: "Can I paste instagram.com/username/reel/CODE?",
    answer:
      "Yes. A profile-style link such as instagram.com/nasa/reel/CODE uses the same shortcode as instagram.com/reel/CODE. IgWorld reads the code after /reel/, /p/, or /tv/.",
  },
  {
    question: "Why will a story link fail after a day?",
    answer:
      "Instagram removes a story 24 hours after it is posted, unless the owner keeps it as a highlight. A story link that worked yesterday can be gone today. Highlights stay until the owner deletes them.",
  },
  {
    question: "Does IgWorld download private Instagram posts?",
    answer:
      "No. Only posts, reels, stories, highlights, and profile photos that are already public can be saved. IgWorld does not ask for an Instagram password.",
  },
];

const ARTICLE_LD = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  datePublished: CONTENT_UPDATED,
  dateModified: CONTENT_UPDATED,
  mainEntityOfPage: `${SITE_URL}/how-to-download-instagram`,
  author: { "@type": "Organization", name: "IgWorld", url: SITE_URL },
  publisher: {
    "@type": "Organization",
    name: "IgWorld",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
  },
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

export default function HowToDownloadInstagramPage() {
  return (
    <article className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }} />

      <Breadcrumbs items={[{ label: "How to download Instagram" }]} />

      <div className="max-w-[760px] mx-auto px-4 sm:px-6 space-y-8 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#e1306c]">
            Updated {CONTENT_UPDATED}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-tight">
            How to download a public Instagram Reel, post, or story
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-primary)]">
            Copy the link in Instagram, paste it on the{" "}
            <Link href="/" className="text-[#e1306c] font-semibold hover:underline">
              IgWorld downloader
            </Link>
            , and save the MP4 or JPG. The newer Copy Link addresses that start with{" "}
            <span className="font-medium text-[var(--text-primary)]">instagram.com/share/</span> work,
            because IgWorld follows them to the real post. No Instagram login is required. Private
            accounts are not supported.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">How do you save an Instagram Reel?</h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Open the Reel in the Instagram app or on instagram.com.</li>
            <li>Tap Share, then Copy link. You can also copy a link that includes your username, such as instagram.com/name/reel/CODE.</li>
            <li>Paste the whole link into IgWorld and choose Download.</li>
            <li>Save the MP4. If the post also has a cover image, a JPG is offered separately.</li>
          </ol>
          <p>
            The same three steps work for a photo (<span className="font-medium text-[var(--text-primary)]">/p/CODE</span>),
            a carousel, a video, and an IGTV link (<span className="font-medium text-[var(--text-primary)]">/tv/CODE</span>).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Which Instagram link formats can you paste?</h2>
          <p>
            Instagram changed Copy Link. The code in a /share/ URL is a redirect token, not the media shortcode.
            IgWorld resolves that redirect, then downloads the public file. A tracking parameter named igsh can be left on the link. It is ignored.
          </p>
          <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
            <table className="w-full text-left text-xs sm:text-sm">
              <caption className="sr-only">Instagram link formats IgWorld accepts</caption>
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Link you copy</th>
                  <th className="px-3 py-2 font-semibold">What it is</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["instagram.com/reel/CODE or /reels/CODE", "A Reel. CODE is the shortcode."],
                  ["instagram.com/username/reel/CODE", "The same Reel, copied from a profile."],
                  ["instagram.com/p/CODE or /username/p/CODE", "A photo, video, or carousel post."],
                  ["instagram.com/share/reel/TOKEN or /share/p/TOKEN", "App share link. TOKEN is not the shortcode."],
                  ["instagram.com/share/TOKEN", "Short share link. It redirects to /reel/ or /p/."],
                  ["instagram.com/stories/username/ID", "One public story, while it is still live."],
                  ["instagram.com/stories/highlights/ID", "A highlight the owner has kept."],
                ].map(([link, meaning]) => (
                  <tr key={link} className="border-t border-[var(--border-subtle)]">
                    <td className="px-3 py-2 font-medium text-[var(--text-primary)]">{link}</td>
                    <td className="px-3 py-2">{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">What cannot be downloaded?</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Private accounts and posts that only followers can see.</li>
            <li>A story after Instagram deletes it. Stories last 24 hours unless they are saved as a highlight.</li>
            <li>A share link whose post was deleted or restricted. The redirect may still open, but there is no public file to save.</li>
          </ul>
          <p>
            Instagram documents that stories disappear after 24 hours in its{" "}
            <a
              href="https://help.instagram.com/1660923094227526"
              className="text-[#e1306c] font-semibold hover:underline"
              rel="noopener noreferrer"
            >
              Stories help page
            </a>
            . Saving someone else&apos;s photo or video can still be restricted by copyright. Instagram&apos;s{" "}
            <a
              href="https://help.instagram.com/535503073130320"
              className="text-[#e1306c] font-semibold hover:underline"
              rel="noopener noreferrer"
            >
              copyright help
            </a>{" "}
            explains how rights holders report copies. IgWorld is not affiliated with Instagram or Meta.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Which tool should you open?</h2>
          <p>The box on the homepage detects the link. These pages are the same downloader, focused on one format:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-reels-downloader">Reels downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-video-downloader">Video downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-post-downloader">Photo downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-carousel-downloader">Carousel downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-story-downloader">Story downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-profile-picture-downloader">Profile picture downloader</Link></li>
          </ul>
        </section>
      </div>

      <FaqAccordion
        items={FAQS}
        title="Questions about Instagram download links"
        subtitle="Short answers about share links, stories, and private accounts."
      />
    </article>
  );
}

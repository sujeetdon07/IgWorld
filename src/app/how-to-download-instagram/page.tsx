import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

const TITLE = "How to Download Instagram Reels, Posts, and Stories";
const DESCRIPTION =
  "Copy an Instagram link—including new instagram.com/share/ links—paste it into IgWorld, and save the public MP4 or JPG. Works on iPhone, Android, and desktop with no login.";

export const metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/how-to-download-instagram",
  type: "article",
  keywords: [
    "how to download instagram reels",
    "instagram share link downloader",
    "save instagram reels to iphone camera roll",
    "download instagram story without login",
    "instagram link formats",
  ],
});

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
    question: "How do I move a downloaded Reel into my iPhone Camera Roll?",
    answer:
      "After tapping Download MP4 Video in iOS Safari, open the Files app, go to Downloads, open the MP4 file, tap the Share icon, and choose Save Video to save it into Photos.",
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
  inLanguage: "en",
  datePublished: CONTENT_UPDATED,
  dateModified: CONTENT_UPDATED,
  mainEntityOfPage: `${SITE_URL}/how-to-download-instagram`,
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
      name: "How to download Instagram",
      item: `${SITE_URL}/how-to-download-instagram`,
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

export default function HowToDownloadInstagramPage() {
  return (
    <article className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_LD) }} />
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
            <li>Tap Share, then Copy link. You can also copy a link that includes a username, such as instagram.com/name/reel/CODE.</li>
            <li>Paste the whole link into IgWorld and choose Download.</li>
            <li>Save the MP4. If the post also has a cover image, a JPG is offered separately.</li>
          </ol>
          <p>
            The same steps work for a photo (<span className="font-medium text-[var(--text-primary)]">/p/CODE</span>),
            a carousel, a video, and an IGTV link (<span className="font-medium text-[var(--text-primary)]">/tv/CODE</span>).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Which Instagram link formats can you paste?</h2>
          <p>
            Instagram changed Copy Link. The code in a <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/</code> URL is a redirect token, not the media shortcode.
            IgWorld resolves that redirect, then downloads the public file. A tracking parameter named <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">igsh</code> can be left on the link—it is stripped automatically.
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
                  ["instagram.com/tv/CODE", "An IGTV video post."],
                  ["instagram.com/share/reel/TOKEN or /share/p/TOKEN", "App share link. TOKEN is not the shortcode."],
                  ["instagram.com/share/TOKEN", "Short share link. It redirects to /reel/ or /p/."],
                  ["instagram.com/stories/username/ID", "One public story, while it is still live (24h)."],
                  ["instagram.com/stories/highlights/ID or /s/TOKEN", "A highlight the owner has kept."],
                  ["@username or instagram.com/username/", "Public profile avatar (DP) lookup."],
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
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Where do downloaded files save on iPhone, Android &amp; PC?</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-[var(--text-primary)]">iPhone &amp; iPad (Safari):</strong> Downloads save to the <strong>Files</strong> app under Downloads. Open the video, tap Share, and select <strong>Save Video</strong> to put it in your Photos Camera Roll.</li>
            <li><strong className="text-[var(--text-primary)]">Android (Chrome):</strong> Files save straight to your <strong>Downloads</strong> folder and appear in your Gallery app.</li>
            <li><strong className="text-[var(--text-primary)]">Windows, macOS &amp; Linux:</strong> Files save to your browser&apos;s default Downloads directory as standard MP4 or JPG files.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">What cannot be downloaded?</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Private accounts and posts that only followers can see.</li>
            <li>A story after Instagram deletes it. Stories last 24 hours unless they are saved as a highlight.</li>
            <li>A share link whose post was deleted or restricted. The redirect may still open, but there is no public file to save.</li>
            <li>Single files larger than IgWorld&apos;s 300 MB stream guard.</li>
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
          <p>The box on the homepage detects the link automatically. These dedicated pages open the same downloader pre-configured for one format:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-reels-downloader">Instagram Reels downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-video-downloader">Instagram Video downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-post-downloader">Instagram Photo &amp; Post downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-carousel-downloader">Instagram Carousel downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-story-downloader">Instagram Story downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-highlights-downloader">Instagram Highlights downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-profile-picture-downloader">Instagram Profile picture (DP) downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-igtv-downloader">Instagram IGTV downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-share-link-downloader">Instagram /share/ link downloader</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/save-instagram-reels-to-iphone-camera-roll">Save Instagram Reels to iPhone Camera Roll</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/save-instagram-reels-to-android-gallery">Save Instagram Reels to the Android gallery</Link></li>
            <li><Link className="text-[#e1306c] font-semibold hover:underline" href="/instagram-downloader-without-login">Instagram downloader without login</Link></li>
          </ul>
        </section>
      </div>

      <FaqAccordion
        items={FAQS}
        title="Questions about Instagram download links"
        subtitle="Short answers about share links, iPhone Camera Roll saving, stories, and private accounts."
      />
    </article>
  );
}

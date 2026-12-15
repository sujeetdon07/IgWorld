import { ArchiveBrowser } from "@/components/downloader/ArchiveBrowser";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { SITE_URL, TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

const title = "How to Download Your Instagram Archive";
const description = "Open an Instagram export ZIP locally to save archived Stories, posts and profile pictures in their exported resolution. Learn how to request your archive.";
const path = "/instagram-archive-download";

export const metadata = buildPageMetadata({ title, description, path, type: "article" });

export default function ArchiveGuide() {
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    mainEntityOfPage: SITE_URL + path,
    author: { "@id": SITE_URL + "/#organization" },
    datePublished: "2026-12-15",
  };
  return (
    <>
      <Breadcrumbs items={[{ label: "Instagram archive" }]} />
      <article className="max-w-3xl mx-auto px-5 py-10 space-y-5 leading-relaxed [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_a]:underline [&_a]:underline-offset-4">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
        <h1 className="text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">{title}</h1>
        <p>Your Instagram Archive is private. To save one old Story, open Archive in the Instagram app. For a collection of photos and videos, request an export from Instagram. Once you have the ZIP, use the file picker below to save individual photos and videos.</p>

        <ArchiveBrowser />

        <h2>Save one archived Story</h2>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Open your Instagram profile, tap the menu and choose <strong>Archive</strong>.</li>
          <li>Select <strong>Stories archive</strong> and find the Story by date. For a hidden feed post, switch to <strong>Posts archive</strong>.</li>
          <li>Open the Story and tap <strong>More</strong>. Choose Save photo or Save video if available. For a post without a save option, try an account export.</li>
        </ol>
        <p>If a Story is missing, check that you are using the right account. Turning on archiving now cannot restore Stories that were never saved.</p>

        <h2>Export photos and videos in bulk</h2>
        <ol className="list-decimal pl-5 space-y-2">
          <li>In Instagram settings, open <strong>Accounts Center</strong> or <strong>Meta Account</strong>, then <strong>Your information and permissions</strong>.</li>
          <li>Choose <strong>Export your information</strong>, create an export, select your Instagram profile and choose to export to your device.</li>
          <li>Select the content and date range you need. For older posts, check the start date. Choose high media quality if offered and start the export.</li>
          <li>When Instagram says the files are ready, return to the export screen and download them. Keep the archive private as it may contain personal account data.</li>
        </ol>
        <p>Menu names vary by app version. See <a href="https://help.instagram.com/181231772500920">Instagram’s account export instructions</a> for details.</p>

        <h2>Can I save a Story after 24 hours?</h2>
        <p>If the creator added it to a public Highlight, copy the Highlight link and open the <Link href={"/" + TOOLS.highlights.slug}>Instagram Highlights downloader</Link>. For a Story still live on a public profile, use the <Link href={"/" + TOOLS.story.slug}>Story downloader</Link>. An expired Story link alone cannot retrieve a private copy.</p>
      </article>
    </>
  );
}

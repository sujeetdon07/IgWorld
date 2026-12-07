import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.reels.title,
  description: TOOLS.reels.metaDescription,
  path: `/${TOOLS.reels.slug}`,
  keywords: TOOLS.reels.keywords,
});

export default function ReelsDownloaderPage() {
  const tool = TOOLS.reels;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Download Instagram Reels in Original MP4 Quality with Audio
          </h2>
          <p>
            The IgWorld Instagram Reels Downloader saves public Reels directly from Instagram&apos;s CDN as standard MP4 files with their original audio track intact and no added watermarks. Paste any <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/reel/</code>, <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/username/reel/</code>, or <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/reel/</code> link—no Instagram login or app install required.
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Why Browser Downloading Beats App-Store Downloader Apps
          </h3>
          <p>
            Many mobile apps that claim to save Reels require signing in with your Instagram credentials, which exposes your account to phishing or automated-activity restrictions, and break whenever Instagram changes its app endpoints. Running directly in Safari, Chrome, or a desktop browser keeps your account completely separate and lets you save the published MP4 file cleanly.
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Saving Reels to Camera Roll on iPhone &amp; Android
          </h3>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>iPhone &amp; iPad (Safari):</strong> Tap Download MP4 Video, open the downloaded file in the <strong>Files</strong> app (Downloads folder), tap the Share icon, and choose <strong>Save Video</strong> to add it to Photos.</li>
            <li><strong>Android (Chrome):</strong> Tap Download MP4 Video to save directly into your device&apos;s <strong>Downloads</strong> folder, where it appears in your Gallery or Files app.</li>
            <li><strong>Desktop (Windows, macOS, Linux):</strong> Saves the MP4 directly to your browser&apos;s Downloads folder for playback in QuickTime, VLC, or any media editor.</li>
          </ul>
        </>
      }
    />
  );
}

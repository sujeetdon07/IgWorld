import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.video.title,
  description: TOOLS.video.metaDescription,
  path: `/${TOOLS.video.slug}`,
  keywords: TOOLS.video.keywords,
});

export default function VideoDownloaderPage() {
  const tool = TOOLS.video;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Download Public Instagram Videos as MP4 in Your Browser
          </h2>
          <p>
            The IgWorld Instagram Video Downloader resolves public Instagram feed videos, clips, and <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/</code> links into direct MP4 downloads up to 300 MB per file. Videos stream straight from Instagram&apos;s CDN with HTTP byte-range support and zero added watermarks.
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            No Browser Extensions, No Login, No Stored Files
          </h3>
          <p>
            You do not need to install desktop programs, risky mobile APKs, or browser extensions. IgWorld proxies the public CDN stream directly to your browser over HTTPS without storing downloaded videos on disk or requesting your Instagram credentials.
          </p>
        </>
      }
    />
  );
}

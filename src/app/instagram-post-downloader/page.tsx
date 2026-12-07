import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.post.title,
  description: TOOLS.post.metaDescription,
  path: `/${TOOLS.post.slug}`,
  keywords: TOOLS.post.keywords,
});

export default function PostDownloaderPage() {
  const tool = TOOLS.post;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Download Public Instagram Photos &amp; Posts in Original Resolution
          </h2>
          <p>
            Taking a screenshot on mobile crops the photo, lowers resolution, and captures Instagram&apos;s interface buttons. The IgWorld Instagram Post Downloader fetches the direct JPG or MP4 file published on Instagram&apos;s CDN from any public <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/p/</code> or <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/p/</code> link.
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Single Photos, Feed Videos &amp; Multi-Item Posts
          </h3>
          <p>
            Whether the post is a single high-resolution photograph, a feed video, or a multi-slide album, IgWorld automatically detects the format and serves clean, watermark-free JPG and MP4 files ready to save on iOS, Android, macOS, Windows, or Linux.
          </p>
        </>
      }
    />
  );
}

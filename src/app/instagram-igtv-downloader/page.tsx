import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.igtv.title,
  description: TOOLS.igtv.metaDescription,
  path: `/${TOOLS.igtv.slug}`,
  keywords: TOOLS.igtv.keywords,
});

export default function IgtvDownloaderPage() {
  const tool = TOOLS.igtv;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Download Public Instagram IGTV (/tv/) Videos in Original MP4
          </h2>
          <p>
            Even though Instagram folded IGTV into standard video posts, older long-form interviews, tutorials, and broadcasts still live at <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">instagram.com/tv/CODE</code> URLs. IgWorld resolves these links and streams the original published MP4 file directly to your device.
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            HTTP Byte-Range Streaming &amp; 300 MB Stream Guard
          </h3>
          <p>
            Longer videos benefit from HTTP <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">Range</code> forwarding (<code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">206 Partial Content</code>), allowing responsive seeking in the preview player and clean MP4 downloads up to IgWorld&apos;s 300 MB per-file proxy limit.
          </p>
        </>
      }
    />
  );
}

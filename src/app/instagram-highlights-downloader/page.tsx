import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.highlights.title,
  description: TOOLS.highlights.metaDescription,
  path: `/${TOOLS.highlights.slug}`,
  keywords: TOOLS.highlights.keywords,
});

export default function HighlightsDownloaderPage() {
  const tool = TOOLS.highlights;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Save Public Instagram Story Highlights &amp; /s/ Links
          </h2>
          <p>
            Story Highlights are collections of Stories pinned to an Instagram profile beyond the 24-hour Story limit. IgWorld accepts both standard <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/stories/highlights/ID</code> links and short <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/s/...</code> share links, letting you preview and save highlight photos and videos without logging in.
          </p>
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-sm space-y-2">
            <h4 className="font-bold flex items-center gap-2">
              Public Accounts Only — No Login Required
            </h4>
            <p>
              IgWorld never asks for your Instagram password or session cookie. Only publicly accessible highlight albums are supported; private accounts cannot be accessed.
            </p>
          </div>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Automatic Short-Token Decoding
          </h3>
          <p>
            When you copy a highlight link from the mobile app, Instagram often produces a base64-encoded <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/s/</code> URL. IgWorld decodes the highlight ID automatically and presents each available item in slider or grid view.
          </p>
        </>
      }
    />
  );
}

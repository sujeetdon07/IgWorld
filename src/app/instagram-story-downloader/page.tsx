import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.story.title,
  description: TOOLS.story.metaDescription,
  path: `/${TOOLS.story.slug}`,
  keywords: TOOLS.story.keywords,
});

export default function StoryDownloaderPage() {
  const tool = TOOLS.story;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Save Public Instagram Stories Before They Expire in 24 Hours
          </h2>
          <p>
            Instagram Stories automatically disappear 24 hours after posting unless pinned to Highlights. IgWorld lets you preview and save active public photo (JPG) and video (MP4) stories in your browser without signing into Instagram or appearing in the creator&apos;s viewer list.
          </p>
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-sm space-y-2">
            <h4 className="font-bold flex items-center gap-2">
              No Instagram Login Required
            </h4>
            <p>
              IgWorld never asks for your Instagram username, password, or session cookies. All lookups run strictly against publicly accessible story endpoints. Private accounts and expired stories cannot be downloaded.
            </p>
          </div>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Photo Stories, Video Stories &amp; Cover Stills
          </h3>
          <p>
            When a public story contains a video clip, IgWorld provides the MP4 video download alongside an optional still photo (JPG) download when Instagram exposes a separate cover frame. Multi-item active story trays can be browsed in slider or grid view and saved individually or sequentially.
          </p>
        </>
      }
    />
  );
}

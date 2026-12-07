import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.profile.title,
  description: TOOLS.profile.metaDescription,
  path: `/${TOOLS.profile.slug}`,
  keywords: TOOLS.profile.keywords,
});

export default function ProfilePictureDownloaderPage() {
  const tool = TOOLS.profile;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            View &amp; Download Full-Size Instagram Profile Pictures (DP)
          </h2>
          <p>
            Instagram displays profile avatars as small circular thumbnails inside the app with no zoom button. The IgWorld Profile Picture Downloader lets you enter any public <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">@username</code> or profile link to preview the uncropped 1:1 square image (up to 1080×1080 HD when exposed by Instagram) and download it as a clean JPG.
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Square vs. Circle Preview &amp; File Details
          </h3>
          <p>
            Before saving, you can switch between the <strong>1:1 Original Square</strong> view and a <strong>Circle Mask</strong> preview, inspect the exact pixel dimensions and file size when returned by Instagram&apos;s CDN, or open the full-resolution image in a new browser tab.
          </p>
        </>
      }
    />
  );
}

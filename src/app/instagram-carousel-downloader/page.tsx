import { ToolPageTemplate } from "@/components/tool/ToolPageTemplate";
import { TOOLS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: TOOLS.carousel.title,
  description: TOOLS.carousel.metaDescription,
  path: `/${TOOLS.carousel.slug}`,
  keywords: TOOLS.carousel.keywords,
});

export default function CarouselDownloaderPage() {
  const tool = TOOLS.carousel;

  return (
    <ToolPageTemplate
      tool={tool}
      contentSection={
        <>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Download Multi-Photo &amp; Video Instagram Carousels
          </h2>
          <p>
            Instagram carousel posts combine multiple photos and video clips in a single swipeable post. IgWorld inspects the post payload, displays every extracted slide in both a keyboard/swipe slider and a grid overview, and lets you download individual slides or save all extracted slides sequentially with one click.
          </p>
          <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-800 dark:text-blue-300 text-sm space-y-2">
            <h4 className="font-bold flex items-center gap-2">
              Carousel Availability in Public Mode
            </h4>
            <p>
              When Instagram&apos;s public post payload exposes all child slides, every photo and video slide is parsed and listed for download. On posts where Instagram&apos;s anonymous embed only exposes the primary slide, that lead media item is still returned.
            </p>
          </div>
          <h3 className="text-xl font-bold text-[var(--text-primary)] pt-2">
            Mixed Photo &amp; Video Slides
          </h3>
          <p>
            Each slide in a carousel is checked independently: image slides save as JPG and video slides save as MP4, named sequentially with slide numbers so your album stays in order.
          </p>
        </>
      }
    />
  );
}

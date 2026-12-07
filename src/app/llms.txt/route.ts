import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";

export function GET() {
  const body = `# IgWorld

> IgWorld is a free browser tool that downloads public Instagram Reels, videos, photos, carousels, stories, highlights, and profile pictures. No Instagram login is required. Private accounts are not supported.

IgWorld is not affiliated with Instagram or Meta.

## Download

- [Instagram downloader](${SITE_URL}/): paste a public link and save the file.
- [How to download Instagram](${SITE_URL}/how-to-download-instagram): share-link formats, steps, and limits.
- [Reels](${SITE_URL}/instagram-reels-downloader)
- [Video](${SITE_URL}/instagram-video-downloader)
- [Photo](${SITE_URL}/instagram-post-downloader)
- [Carousel](${SITE_URL}/instagram-carousel-downloader)
- [Story](${SITE_URL}/instagram-story-downloader)
- [Highlights](${SITE_URL}/instagram-highlights-downloader)
- [Profile picture](${SITE_URL}/instagram-profile-picture-downloader)
- [IGTV](${SITE_URL}/instagram-igtv-downloader)

## Facts

- Accepted links include instagram.com/reel/CODE, instagram.com/username/reel/CODE, instagram.com/p/CODE, and instagram.com/share/... copy links. The token after /share/ is not the post code. IgWorld follows that redirect.
- The igsh parameter is tracking and can be ignored.
- Stories disappear from Instagram after 24 hours.
- Files are the public media Instagram serves, up to the published resolution.

Updated: ${CONTENT_UPDATED}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

import { CONTENT_UPDATED, SITE_URL } from "@/lib/constants";

export function GET() {
  const body = `# IgWorld

> IgWorld is a free, browser-based Instagram downloader that saves publicly accessible Instagram Reels, videos, photos, carousels, active stories, highlights, IGTV posts, and profile pictures. No Instagram login or app install is required. Private accounts are not supported.

IgWorld is independent and is not affiliated with Instagram or Meta Platforms, Inc.

## Pages & Tools

- [Instagram Downloader (Home)](${SITE_URL}/): Auto-detects link type or @username and streams the public MP4 or JPG file.
- [How to Download Instagram Guide](${SITE_URL}/how-to-download-instagram): Accepted link formats, /share/ redirect behavior, iPhone/Android saving steps, and constraints.
- [Instagram Share Link Downloader](${SITE_URL}/instagram-share-link-downloader): How IgWorld resolves /share/reel/ and /share/ redirect links and removes igsh tracking tags.
- [Save Reels to iPhone Camera Roll](${SITE_URL}/save-instagram-reels-to-iphone-camera-roll): iOS Safari -> Files app -> Save Video workflow without third-party apps.
- [Save Reels to Android Gallery](${SITE_URL}/save-instagram-reels-to-android-gallery): Chrome saves the MP4 to Downloads; share it into Google Photos or Samsung Gallery.
- [Instagram Downloader Without Login](${SITE_URL}/instagram-downloader-without-login): What works without signing in, privacy boundaries, and public-only enforcement.
- [Instagram Reels Downloader](${SITE_URL}/instagram-reels-downloader): Download public Reels as MP4 with audio when available.
- [Instagram Video Downloader](${SITE_URL}/instagram-video-downloader): Download public feed videos as MP4.
- [Instagram Photo & Post Downloader](${SITE_URL}/instagram-post-downloader): Download public single photos and posts in published JPG/MP4 quality.
- [Instagram Carousel Downloader](${SITE_URL}/instagram-carousel-downloader): Preview and save slides from public carousel posts sequentially or individually.
- [Instagram Story Downloader](${SITE_URL}/instagram-story-downloader): Save active 24-hour public stories without logging in.
- [Instagram Highlights Downloader](${SITE_URL}/instagram-highlights-downloader): Download public Story Highlights and /s/ share links.
- [Instagram Profile Picture Downloader](${SITE_URL}/instagram-profile-picture-downloader): View and download public profile avatars (DP) via profile URL or @username.
- [Instagram IGTV Downloader](${SITE_URL}/instagram-igtv-downloader): Download public /tv/ videos in MP4.

- [Instagram Archive Guide](${SITE_URL}/instagram-archive-download): Open a local Instagram ZIP export and save individual Stories, archived posts and profile photos without re-encoding.

## Factual Capabilities & Constraints

- **Resolution**: IgWorld streams the version Instagram exposes without upscaling. Original uploads, HD avatars and audio tracks are not guaranteed.
- **Archives**: Private Story and post archives require the owner's Instagram account. Only publicly visible Highlights can be retrieved here.

- **No Login / No Passwords**: Users never enter Instagram credentials or cookies on the website.
- **Public Content Only**: Private accounts, follower-only stories/posts, and expired 24-hour stories are not supported.
- **Share Link Resolution**: Accepted links include \`instagram.com/reel/CODE\`, \`instagram.com/username/reel/CODE\`, \`instagram.com/p/CODE\`, \`instagram.com/tv/CODE\`, \`instagram.com/stories/username/ID\`, \`instagram.com/stories/highlights/ID\`, \`instagram.com/s/TOKEN\`, and \`instagram.com/share/...\` copy links. IgWorld follows \`/share/\` redirects server-side to find the canonical post shortcode.
- **Tracking Stripped**: Tracking query parameters (\`igsh\`, \`utm_*\`, \`fbclid\`) are stripped during validation.
- **Original Media Proxy**: Files stream over HTTPS from verified Instagram CDN hosts with HTTP byte-range support (\`206 Partial Content\`), zero added IgWorld watermarks, no permanent file storage on disk, and a 300 MB maximum stream limit per file.

Updated: ${CONTENT_UPDATED}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

import { ExtractedMediaData, MediaItem } from "../types/api";
import { parseInstagramOgMeta } from "./htmlDecoder";

const CRAWLER_USER_AGENT =
  "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";

/**
 * Clean Instagram raw URLs by unescaping unicode and query artifacts
 */
function cleanInstagramCdnUrl(urlStr: string): string {
  return urlStr
    .replace(/\\u0026/g, "&")
    .replace(/&amp;/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\/g, "")
    .trim();
}

/**
 * Extracts public media (including direct 1080p MP4 videos) via Instagram's crawler embed endpoint
 */
export async function extractFromEmbed(
  shortcode: string,
  sourceUrl: string,
  isReelHint = false
): Promise<ExtractedMediaData | null> {
  const isReel = isReelHint || sourceUrl.includes("/reel/") || sourceUrl.includes("/reels/");
  const candidateUrls = isReel
    ? [
        `https://www.instagram.com/reel/${shortcode}/embed/`,
        `https://www.instagram.com/reel/${shortcode}/embed/captioned/`,
        `https://www.instagram.com/p/${shortcode}/embed/`,
      ]
    : [
        `https://www.instagram.com/p/${shortcode}/embed/`,
        `https://www.instagram.com/reel/${shortcode}/embed/`,
        `https://www.instagram.com/p/${shortcode}/embed/captioned/`,
      ];

  for (const embedUrl of candidateUrls) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7500);

    try {
      const response = await fetch(embedUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": CRAWLER_USER_AGENT,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          Referer: "https://www.instagram.com/",
        },
      });

      if (!response.ok) {
        void response.body?.cancel().catch(() => {});
        continue;
      }

      const html = await response.text();

      // Check for unavailable content
      if (html.includes("This post is private") || html.includes("Post unavailable")) {
        return null;
      }

      const headEnd = html.indexOf("</head>");
      const headHtml = headEnd !== -1 ? html.slice(0, headEnd + 7) : html;

      // 1. Check for JSON-LD Structured Data in HTML
      let jsonLdVideoUrl: string | null = null;
      let jsonLdImageUrl: string | null = null;
      let jsonLdCaption: string | null = null;
      let jsonLdAuthor: string | null = null;

      for (const m of html.matchAll(/<script\s+type=["']application\/ld\+json["']>([^<]+)<\/script>/gi)) {
        try {
          const parsed = JSON.parse(m[1]);
          if (parsed["@type"] === "VideoObject") {
            if (parsed.contentUrl) jsonLdVideoUrl = parsed.contentUrl;
            if (parsed.thumbnailUrl) jsonLdImageUrl = parsed.thumbnailUrl;
            if (parsed.caption || parsed.description) jsonLdCaption = parsed.caption || parsed.description;
            if (parsed.author?.name) jsonLdAuthor = parsed.author.name;
          } else if (parsed["@type"] === "ImageObject") {
            if (parsed.contentUrl) jsonLdImageUrl = parsed.contentUrl;
            if (parsed.caption || parsed.description) jsonLdCaption = parsed.caption || parsed.description;
            if (parsed.author?.name) jsonLdAuthor = parsed.author.name;
          }
        } catch {
          // Ignore JSON parse errors in script tags
        }
      }

      // 2. Extract direct video_url / playable_url / <video src> from embedded payload
      let videoUrl: string | null = jsonLdVideoUrl;
      if (!videoUrl) {
        const videoIdx = html.indexOf("video_url");
        if (videoIdx !== -1) {
          const sub = html.substring(videoIdx, videoIdx + 2500);
          const match = sub.match(/video_url\\?":\\?"([^"\\]*(?:\\.[^"\\]*)*)/);
          if (match) {
            videoUrl = cleanInstagramCdnUrl(match[1]).split('"')[0];
          }
        }
      }
      if (!videoUrl) {
        const playableMatch = html.match(/"playable_url(?:_quality_hd)?"\s*:\s*"([^"]+)"/);
        if (playableMatch?.[1]) {
          videoUrl = cleanInstagramCdnUrl(playableMatch[1]);
        }
      }
      if (!videoUrl) {
        const videoTagMatch = html.match(/<video[^>]+src=["']([^"']+\.mp4[^"']*)["']/i);
        if (videoTagMatch?.[1]) {
          videoUrl = cleanInstagramCdnUrl(videoTagMatch[1]);
        }
      }

      // 3. Extract display_url (thumbnail/photo)
      let imageUrl: string | null = jsonLdImageUrl;
      if (!imageUrl) {
        const imgIdx = html.indexOf("display_url");
        if (imgIdx !== -1) {
          const sub = html.substring(imgIdx, imgIdx + 2500);
          const match = sub.match(/display_url\\?":\\?"([^"\\]*(?:\\.[^"\\]*)*)/);
          if (match) {
            imageUrl = cleanInstagramCdnUrl(match[1]).split('"')[0];
          }
        }
      }

      // Check EmbeddedMediaImage class in HTML (used by standard photo posts and carousel slides)
      const embeddedImgMatch =
        html.match(/class=["'][^"']*EmbeddedMediaImage[^"']*["'][^>]*src=["']([^"']+)["']/i) ||
        html.match(/src=["']([^"']*(?:cdninstagram\.com|fbcdn\.net)[^"']*)["'][^>]*class=["'][^"']*EmbeddedMediaImage/i);

      if (!imageUrl && embeddedImgMatch) {
        imageUrl = cleanInstagramCdnUrl(embeddedImgMatch[1]);
      }

      // Check display_resources
      if (!imageUrl) {
        const dispResMatch = html.match(/"display_resources":\s*\[([^\]]+)\]/);
        if (dispResMatch) {
          let lastSrc: string | null = null;
          for (const s of dispResMatch[1].matchAll(/"src":\s*"([^"]+)"/g)) {
            lastSrc = s[1];
          }
          if (lastSrc) {
            imageUrl = cleanInstagramCdnUrl(lastSrc);
          }
        }
      }

      // Also check fallback OpenGraph image
      if (!imageUrl) {
        const ogImageMatch =
          headHtml.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
          headHtml.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i);
        if (ogImageMatch) {
          imageUrl = cleanInstagramCdnUrl(ogImageMatch[1]);
        }
      }

      if (!videoUrl && !imageUrl) continue;

      // 4. Extract author
      let username = jsonLdAuthor || "instagram_creator";
      if (!jsonLdAuthor || username === "instagram_creator") {
        const userMatch =
          html.match(/"username\\?":\\?"([^"\\]+)/) ||
          html.match(/username\s*:\s*['"]([^'"]+)['"]/);
        if (userMatch) {
          username = userMatch[1].replace(/^[@"“”]+/, "").replace(/["“”]+$/, "").trim();
        }
      }

      // 5. Extract Caption & Metrics from OpenGraph
      const ogTitleMatch = headHtml.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
      const ogDescMatch = headHtml.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i);
      const parsedMeta = parseInstagramOgMeta(
        ogTitleMatch ? ogTitleMatch[1] : null,
        ogDescMatch ? ogDescMatch[1] : null
      );

      if (parsedMeta.username && parsedMeta.username !== "instagram_user") {
        username = parsedMeta.username;
      }

      // 6. Collect media items (supporting videos, photos, and multi-slide carousels)
      const mediaItems: MediaItem[] = [];

      // Check for multi-slide carousel in embedded JSON / GraphSidecar
      const hasSidecar = html.includes("edge_sidecar_to_children") || html.includes("GraphSidecar");
      if (hasSidecar) {
        const nodeMatches = [
          ...html.matchAll(
            /"__typename"\s*:\s*"Graph(Image|Video)"[\s\S]*?"display_url"\s*:\s*"([^"]+)"(?:[\s\S]*?"video_url"\s*:\s*"([^"]+)")?/g
          ),
        ];

        if (nodeMatches.length > 1) {
          const seen = new Set<string>();
          let slideIdx = 1;

          for (const m of nodeMatches) {
            const isVidNode = m[1] === "Video" || Boolean(m[3]);
            const dUrl = cleanInstagramCdnUrl(m[2]);
            const vUrl = m[3] ? cleanInstagramCdnUrl(m[3]) : undefined;
            const targetStreamUrl = isVidNode && vUrl ? vUrl : dUrl;
            const ext = isVidNode ? "mp4" : "jpg";

            if (targetStreamUrl && !seen.has(targetStreamUrl)) {
              seen.add(targetStreamUrl);
              mediaItems.push({
                id: `${shortcode}_slide_${slideIdx}`,
                type: isVidNode ? "video" : "image",
                thumbnailUrl: dUrl,
                downloadUrl: `/api/v1/stream?url=${encodeURIComponent(targetStreamUrl)}&type=${ext}&filename=instagram_${shortcode}_slide_${slideIdx}.${ext}`,
                directUrl: targetStreamUrl,
                extension: ext,
                quality: isVidNode ? "Full HD Video (1080p MP4)" : "Original High Resolution (JPG)",
              });
              slideIdx++;
            }
          }
        }
      }

      if (mediaItems.length === 0) {
        if (videoUrl) {
          // Video Post / Reel (thumbnail is the poster, not a separate slide)
          mediaItems.push({
            id: shortcode,
            type: "video",
            thumbnailUrl: imageUrl || videoUrl,
            downloadUrl: `/api/v1/stream?url=${encodeURIComponent(videoUrl)}&type=mp4&filename=instagram_${shortcode}.mp4`,
            directUrl: videoUrl,
            extension: "mp4",
            quality: "Full HD Video (1080p MP4)",
          });
        } else {
          // Single Photo Post (multi-slide carousels are handled above via hasSidecar)
          // If this is a Reel/Video post and embed omitted the MP4 stream, do not return the cover photo as the post result.
          const pageLooksLikeVideo =
            isReel ||
            html.includes('"is_video":true') ||
            html.includes('"GraphVideo"') ||
            html.includes('"VideoObject"');
          if (pageLooksLikeVideo) {
            continue;
          }

          const primaryImg = imageUrl || (embeddedImgMatch?.[1] ? cleanInstagramCdnUrl(embeddedImgMatch[1]) : null);

          if (primaryImg && primaryImg.startsWith("http")) {
            mediaItems.push({
              id: shortcode,
              type: "image",
              thumbnailUrl: primaryImg,
              downloadUrl: `/api/v1/stream?url=${encodeURIComponent(primaryImg)}&type=jpg&filename=instagram_${shortcode}.jpg`,
              directUrl: primaryImg,
              extension: "jpg",
              quality: "Original High Resolution (JPG)",
            });
          }
        }
      }

      if (mediaItems.length === 0) {
        continue;
      }

      const primaryType = mediaItems.length > 1 ? "carousel" : mediaItems[0].type;

      return {
        id: shortcode,
        shortcode,
        type: primaryType,
        isReel: Boolean(videoUrl) || isReel,
        caption: jsonLdCaption || parsedMeta.caption || `Instagram Post by @${username}`,
        author: {
          username,
        },
        metrics: {
          likes: parsedMeta.likes,
          comments: parsedMeta.comments,
        },
        media: mediaItems,
        sourceUrl,
        timestamp: Math.floor(Date.now() / 1000),
      };
    } catch {
      continue;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return null;
}

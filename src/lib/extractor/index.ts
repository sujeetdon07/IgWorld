import { ExtractedMediaData, ExtractionErrorCode, ToolType } from "../types/api";
import { normalizePastedInstagramInput } from "../instagramLinks";
import { parseInstagramUrl } from "../security/sanitize";
import { validateSafeInstagramUrl } from "../security/ssrf";
import { mediaCache } from "../cache/memoryCache";
import { extractFromEmbed } from "./embed";
import { extractFromOpenGraph } from "./opengraph";
import { extractProfileData } from "./profile";
import { extractFromPublicGraphql } from "./publicGraphql";
import { resolveInstagramShareUrl } from "./shareResolve";
import { getStory } from "./stories";
import { getHighlight } from "./highlights";

export { getStory } from "./stories";
export { getHighlight } from "./highlights";

export interface ExtractionResult {
  success: boolean;
  type?: ToolType;
  storyUrl?: string;
  data?: ExtractedMediaData;
  error?: {
    code: ExtractionErrorCode;
    message: string;
    suggestion?: string;
  };
}

const inFlightExtractions = new Map<string, Promise<ExtractionResult>>();

/**
 * Orchestrator for extracting Instagram media across multiple fallback strategies
 */
export async function extractInstagramMedia(
  rawUrl: string,
  preferredTool?: ToolType
): Promise<ExtractionResult> {
  // 0. Pull the Instagram URL out of pasted share text and unwrap login redirects
  const normalizedUrl = normalizePastedInstagramInput(rawUrl);

  // 1. SSRF and Domain Security Validation
  const ssrfCheck = await validateSafeInstagramUrl(normalizedUrl);
  if (!ssrfCheck.isValid || !ssrfCheck.sanitizedUrl) {
    return {
      success: false,
      error: {
        code: "SSRF_DETECTED",
        message: ssrfCheck.error || "The submitted URL could not be verified.",
        suggestion: "Please enter a valid, public Instagram post, reel, or profile link.",
      },
    };
  }

  // Share links (/share/TOKEN, /share/reel/TOKEN) redirect to the real /p/ or /reel/ shortcode.
  let safeUrl = await resolveInstagramShareUrl(ssrfCheck.sanitizedUrl);

  // 2. Parse URL structure
  let parsed = parseInstagramUrl(safeUrl);
  if (preferredTool === "story" && parsed.isValid && parsed.type === "profile" && parsed.username) {
    safeUrl = `https://www.instagram.com/stories/${parsed.username}/`;
    parsed = parseInstagramUrl(safeUrl);
  }
  if (!parsed.isValid) {
    return {
      success: false,
      error: {
        code: "INVALID_URL",
        message: parsed.error || "Could not recognize the Instagram URL pattern.",
        suggestion: "Ensure the URL starts with https://www.instagram.com/reel/, /p/, or /stories/.",
      },
    };
  }

  const cacheKey = parsed.type === "story"
    ? `story:${parsed.username?.toLowerCase()}:${parsed.storyId || "active"}`
    : `${parsed.type}:${parsed.highlightId || parsed.shortcode || parsed.username || safeUrl}${parsed.storyMediaId ? ":" + parsed.storyMediaId : ""}`;

  const cachedData = mediaCache.get(cacheKey);
  if (cachedData) {
    return {
      success: true,
      data: cachedData,
    };
  }

  const flightKey = `${parsed.type}:${cacheKey}`;
  if (flightKey) {
    const existing = inFlightExtractions.get(flightKey);
    if (existing) return existing;
  }

  const runExtraction = async (): Promise<ExtractionResult> => {
    // 4. Profile Extraction
    if (parsed.type === "profile" && parsed.username) {
      const profileData = await extractProfileData(parsed.username, safeUrl);
      if (profileData) {
        mediaCache.set(cacheKey, profileData, 120_000);
        return { success: true, data: profileData };
      }
      return {
        success: false,
        error: {
          code: "CONTENT_UNAVAILABLE",
          message: `The public profile photo for @${parsed.username} could not be loaded.`,
          suggestion: "Check that the account is public and the username is correct. Instagram may be temporarily withholding the photo.",
        },
      };
    }

    // 5b. Dedicated Story Extraction Flow
    if (parsed.type === "story") {
      const storyResult = await getStory(parsed, safeUrl);
      if (storyResult.success && storyResult.data) {
        mediaCache.set(cacheKey, storyResult.data, 45_000);
      }
      if (!storyResult.success && parsed.username && (!parsed.storyId || /^\d+$/.test(parsed.storyId))) {
        const path = parsed.storyId ? parsed.storyId + "/" : "";
        return { ...storyResult, storyUrl: `https://www.instagram.com/stories/${parsed.username}/${path}` };
      }
      return storyResult;
    }

    // 5c. Dedicated Highlight Extraction Flow
    if (parsed.type === "highlights") {
      const highlightResult = await getHighlight(parsed, safeUrl);
      if (highlightResult.success && highlightResult.data) {
        mediaCache.set(cacheKey, highlightResult.data);
      }
      return highlightResult;
    }

    // 6. Media Extraction (Reels, Posts, Videos, Carousels, IGTV)
    if (parsed.shortcode) {
      const isReel =
        preferredTool === "reels" ||
        parsed.type === "reels" ||
        safeUrl.includes("/reel/") ||
        safeUrl.includes("/reels/");

      const publicData = await extractFromPublicGraphql(parsed.shortcode, safeUrl, isReel);
      if (publicData) {
        mediaCache.set(cacheKey, publicData);
        return { success: true, data: publicData };
      }

      // Strategy 3: Public Embed Graph
      const embedData = await extractFromEmbed(parsed.shortcode, safeUrl, isReel);
      if (embedData) {
        mediaCache.set(cacheKey, embedData);
        return { success: true, data: embedData };
      }

      // Strategy 4: OpenGraph crawler simulation (do not lock degraded cover-photo-only Reel results in cache)
      const ogData = await extractFromOpenGraph(parsed.shortcode, safeUrl, isReel);
      if (ogData) {
        if (!isReel || ogData.type === "video") {
          mediaCache.set(cacheKey, ogData);
        }
        return { success: true, data: ogData };
      }
    }

    // If live query was blocked or returned no public media, return clear error
    return {
      success: false,
      error: {
        code: "MEDIA_PRIVATE_OR_UNAVAILABLE",
        message:
          "The requested Instagram media could not be retrieved. It may belong to a private account, has expired, or is restricted in this region.",
        suggestion:
          "Verify that the post or account is 100% public.",
      },
    };
  };

  if (!flightKey) {
    return runExtraction();
  }

  const promise = runExtraction().finally(() => {
    inFlightExtractions.delete(flightKey);
  });
  inFlightExtractions.set(flightKey, promise);
  return promise;
}

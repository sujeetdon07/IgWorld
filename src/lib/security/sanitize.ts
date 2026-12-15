import { ToolType } from "../types/api";
import { isInstagramShareUrl } from "../instagramLinks";

const RESERVED_PATHS = new Set([
  "explore",
  "direct",
  "stories",
  "reel",
  "reels",
  "tv",
  "p",
  "s",
  "share",
  "accounts",
  "about",
  "legal",
  "developer",
  "privacy",
  "terms",
]);

export interface ParsedInstagramUrl {
  isValid: boolean;
  type: ToolType;
  shortcode?: string;
  username?: string;
  storyId?: string;
  highlightId?: string;
  storyMediaId?: string;
  cleanUrl: string;
  error?: string;
}

/**
 * Decodes Instagram short highlight share tokens (e.g. /s/aGlnaGxpZ2h0OjE4MDI5...)
 */
export function decodeHighlightShareToken(token: string): string {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const match = decoded.match(/highlight:([0-9]+)/i);
    if (match) return match[1];
    if (/^[0-9]+$/.test(decoded)) return decoded;
  } catch {
    // Ignore base64 decode failures and return raw token
  }
  return token.replace(/^highlight:/i, "");
}

/**
 * Parses an Instagram URL, identifying media shortcode, IDs, and target content category.
 */
export function parseInstagramUrl(rawUrl: string): ParsedInstagramUrl {
  if (!rawUrl || typeof rawUrl !== "string") {
    return {
      isValid: false,
      type: "post",
      cleanUrl: "",
      error: "Please enter an Instagram URL.",
    };
  }

  const trimmed = rawUrl.trim();

  // 0. Direct username or @username handling (supports dots like "@cristiano.ronaldo" or "cristiano.ronaldo")
  const explicitHandleMatch = trimmed.match(/^@([a-zA-Z0-9_.-]{1,30})$/);
  const bareUserMatch = trimmed.match(/^([a-zA-Z0-9_.-]{1,30})$/);
  const looksLikeDomainOrIp =
    /^\d+(?:\.\d+)+$/.test(trimmed) ||
    trimmed.startsWith(".") ||
    trimmed.endsWith(".") ||
    trimmed.includes("..") ||
    /\.(?:com|net|org|io|co|uk|in|us|de|fr|jp|ru|cn|app|dev|ai|xyz|info|biz|me|tv|gg|ly|gl|to|cc|sh|local|internal|arpa|lan|onion)$/i.test(
      trimmed
    );

  const directCandidate = explicitHandleMatch
    ? explicitHandleMatch[1]
    : bareUserMatch && !trimmed.includes("/") && !looksLikeDomainOrIp
      ? bareUserMatch[1]
      : null;

  if (directCandidate) {
    const candidate = directCandidate.toLowerCase();
    const systemKeywords = RESERVED_PATHS;
    if (!systemKeywords.has(candidate)) {
      return {
        isValid: true,
        type: "profile",
        username: candidate,
        cleanUrl: `https://www.instagram.com/${candidate}/`,
      };
    }
  }

  // Extract optional query parameters like story_media_id
  let storyMediaId: string | undefined;
  try {
    const urlObj = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const smId = urlObj.searchParams.get("story_media_id");
    if (smId) storyMediaId = smId;
  } catch {
    // Invalid URL syntax handled below
  }

  // App copy-link URLs (/share/TOKEN, /share/reel/TOKEN) are redirects, not shortcodes.
  if (isInstagramShareUrl(trimmed)) {
    return {
      isValid: false,
      type: "post",
      cleanUrl: trimmed.split("?")[0],
      error: "This Instagram share link could not be resolved to a post. Copy the link again from the Reel or post.",
    };
  }

  // Pattern matching for various Instagram URL structures.
  // Username-prefixed copies (instagram.com/name/reel/CODE) use the same shortcode.
  // /share/ is excluded so its token is never treated as a shortcode.
  // 1. Reels: instagram.com/reel/CODE/, /reels/CODE/, or /username/reel/CODE/
  const reelMatch = trimmed.match(
    /(?:instagram\.com|instagr\.am)\/(?!share\/)(?:[A-Za-z0-9_.]+\/)?(?:reel|reels)\/([A-Za-z0-9_-]+)/i
  );
  if (reelMatch && reelMatch[1].toLowerCase() !== "audio") {
    return {
      isValid: true,
      type: "reels",
      shortcode: reelMatch[1],
      cleanUrl: `https://www.instagram.com/reel/${reelMatch[1]}/`,
    };
  }

  // 2. Posts/Photos: instagram.com/p/CODE/ or /username/p/CODE/
  const postMatch = trimmed.match(
    /(?:instagram\.com|instagr\.am)\/(?!share\/)(?:[A-Za-z0-9_.]+\/)?p\/([A-Za-z0-9_-]+)/i
  );
  if (postMatch) {
    return {
      isValid: true,
      type: "post",
      shortcode: postMatch[1],
      cleanUrl: `https://www.instagram.com/p/${postMatch[1]}/`,
    };
  }

  // 3. IGTV: instagram.com/tv/CODE/ or /username/tv/CODE/
  const tvMatch = trimmed.match(
    /(?:instagram\.com|instagr\.am)\/(?!share\/)(?:[A-Za-z0-9_.]+\/)?tv\/([A-Za-z0-9_-]+)/i
  );
  if (tvMatch) {
    return {
      isValid: true,
      type: "igtv",
      shortcode: tvMatch[1],
      cleanUrl: `https://www.instagram.com/tv/${tvMatch[1]}/`,
    };
  }

  // 4. Highlights:
  // a) Short share link: instagram.com/s/aGlnaGxpZ2h0...
  const shortHighlightMatch = trimmed.match(/(?:instagram\.com|instagr\.am)\/s\/([A-Za-z0-9_=-]+)/i);
  if (shortHighlightMatch) {
    const token = shortHighlightMatch[1];
    const extractedId = decodeHighlightShareToken(token);
    return {
      isValid: true,
      type: "highlights",
      shortcode: extractedId,
      highlightId: extractedId,
      storyMediaId,
      cleanUrl: trimmed.split("?")[0],
    };
  }

  // b) Standard highlight link: instagram.com/stories/highlights/(highlight:)?12345...
  const highlightMatch = trimmed.match(
    /(?:instagram\.com|instagr\.am)\/stories\/highlights\/(?:highlight:)?([A-Za-z0-9_-]+)/i
  );
  if (highlightMatch) {
    const highlightId = highlightMatch[1].replace(/^highlight:/i, "");
    return {
      isValid: true,
      type: "highlights",
      shortcode: highlightId,
      highlightId,
      storyMediaId,
      cleanUrl: trimmed.split("?")[0],
    };
  }

  // 5. Stories: instagram.com/stories/username/123456789/ or instagram.com/stories/username/
  const storyMatch = trimmed.match(
    /(?:instagram\.com|instagr\.am)\/stories\/([A-Za-z0-9_.-]+)(?:\/([0-9A-Za-z_-]+))?/i
  );
  if (storyMatch && storyMatch[1].toLowerCase() !== "highlights") {
    const username = storyMatch[1];
    const storyId = (storyMatch[2] || storyMediaId)?.replace(/^(\d+)_\d+$/, "$1");
    return {
      isValid: true,
      type: "story",
      username,
      storyId,
      shortcode: storyId || username,
      cleanUrl: trimmed.split("?")[0],
    };
  }

  // 6. Profiles: instagram.com/username/ or instagram.com/@username/ (and profile tabs like /reels/ or /tagged/)
  const profileMatch = trimmed.match(
    /(?:instagram\.com|instagr\.am)\/@?([A-Za-z0-9_.-]+)(?:\/(?:reels|tagged|saved|channel))?\/?(?:[?#].*)?$/i
  );
  if (profileMatch) {
    const candidate = profileMatch[1].toLowerCase();

    if (!RESERVED_PATHS.has(candidate)) {
      return {
        isValid: true,
        type: "profile",
        username: candidate,
        cleanUrl: `https://www.instagram.com/${candidate}/`,
      };
    }
  }

  return {
    isValid: false,
    type: "post",
    cleanUrl: trimmed,
    error: "Unrecognized Instagram URL format. Expected a link to a Reel, Post, Carousel, Story, Highlight, or Profile.",
  };
}

/**
 * Detects the Instagram URL category without throwing errors
 */
export function detectInstagramUrl(rawUrl: string): ToolType | null {
  const parsed = parseInstagramUrl(rawUrl);
  return parsed.isValid ? parsed.type : null;
}

import { ExtractedMediaData, MediaItem } from "../types/api";

const SESSION_USER_AGENT =
  "Instagram 219.0.0.12.117 Android (29/10; 480dpi; 1080x2137; samsung; SM-G973F; beyond1; exynos9820; en_US; 340369965)";

/**
 * Converts Instagram alphanumeric shortcode to BigInt numeric Media ID,
 * or preserves numeric Media ID if already digits.
 */
export function shortcodeToMediaId(shortcode: string): string {
  const trimmed = shortcode.trim();
  if (/^\d+$/.test(trimmed)) {
    return trimmed;
  }

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  let id = BigInt(0);
  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    const val = BigInt(alphabet.indexOf(char));
    if (val < BigInt(0)) continue;
    id = id * BigInt(64) + val;
  }
  return id.toString();
}

let sessionRotationIndex = 0;
let cachedEnvRaw: string | undefined;
let cachedEnvTokens: string[] = [];

function parseCleanSessionTokens(rawSession: string): string[] {
  return rawSession
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .map((s) => s.replace(/sessionid=/gi, "").split(/[;,]/)[0].trim())
    .filter(Boolean);
}

/**
 * Returns session headers — from an explicit override first, then from the server environment pool.
 * Supports rotating across multiple worker accounts (comma-separated tokens).
 */
export function getInstagramSessionHeaders(
  sessionOverride?: string | null
): Record<string, string> | null {
  let cleanToken: string | undefined;

  if (sessionOverride && sessionOverride.trim()) {
    const tokens = parseCleanSessionTokens(sessionOverride);
    if (tokens.length === 0) return null;
    cleanToken = tokens[sessionRotationIndex % tokens.length];
    sessionRotationIndex = (sessionRotationIndex + 1) % tokens.length;
  } else {
    const rawEnv =
      process.env.INSTAGRAM_SESSION_ID ||
      process.env.INSTAGRAM_SESSION_IDS ||
      process.env.INSTAGRAM_COOKIE ||
      "";
    if (!rawEnv.trim()) return null;

    if (rawEnv !== cachedEnvRaw) {
      cachedEnvRaw = rawEnv;
      cachedEnvTokens = parseCleanSessionTokens(rawEnv);
    }

    if (cachedEnvTokens.length === 0) return null;
    cleanToken = cachedEnvTokens[sessionRotationIndex % cachedEnvTokens.length];
    sessionRotationIndex = (sessionRotationIndex + 1) % cachedEnvTokens.length;
  }

  if (!cleanToken) return null;

  return {
    "User-Agent": SESSION_USER_AGENT,
    "X-IG-App-ID": "936619743392459",
    Cookie: `sessionid=${cleanToken};`,
    Accept: "*/*",
  };
}

async function fetchJsonWithTimeout<T = Record<string, unknown>>(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      return null;
    }
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

async function fetchTextWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<string | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      return null;
    }
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export interface InstagramRawItem {
  id?: string | number;
  pk?: string | number;
  media_type?: number;
  product_type?: string;
  video_duration?: number;
  video_versions?: Array<{ url: string }>;
  image_versions2?: {
    candidates?: Array<{ url: string; width?: number; height?: number }>;
    items?: Array<{ url: string; width?: number; height?: number }>;
  };
  carousel_media?: InstagramRawItem[];
  carousel_media_count?: number;
  caption?: { text?: string };
  user?: {
    username?: string;
    full_name?: string;
    profile_pic_url?: string;
    profile_pic_url_hd?: string;
    hd_profile_pic_url_info?: {
      url?: string;
      width?: number;
      height?: number;
    };
    hd_profile_pic_versions?: Array<{
      url?: string;
      width?: number;
      height?: number;
    }>;
    is_verified?: boolean;
    is_private?: boolean;
    id?: string | number;
    pk?: string | number;
  };
  like_count?: number;
  comment_count?: number;
  view_count?: number;
  play_count?: number;
  taken_at?: number;
}

export function parseInstagramApiItem(
  item: InstagramRawItem,
  fallbackShortcode: string,
  slideIndex?: number
): MediaItem | null {
  if (!item) return null;

  const isVideo = item.media_type === 2 || Boolean(item.video_versions);
  const videoUrl = item.video_versions?.[0]?.url;
  const imageUrl =
    item.image_versions2?.candidates?.[0]?.url ||
    item.image_versions2?.items?.[0]?.url;

  if (!videoUrl && !imageUrl) return null;

  const primaryUrl = isVideo && videoUrl ? videoUrl : imageUrl || "";
  const ext = isVideo ? "mp4" : "jpg";
  const itemId =
    item.pk ||
    item.id ||
    (slideIndex !== undefined ? `${fallbackShortcode}_${slideIndex + 1}` : fallbackShortcode);
  const filename =
    slideIndex !== undefined
      ? `instagram_${fallbackShortcode}_slide_${slideIndex + 1}.${ext}`
      : `instagram_${itemId}.${ext}`;

  const hasImage = isVideo && Boolean(imageUrl);
  const imageFilename =
    slideIndex !== undefined
      ? `instagram_${fallbackShortcode}_slide_${slideIndex + 1}_photo.jpg`
      : `instagram_${itemId}_photo.jpg`;
  const imageDownloadUrl =
    hasImage && imageUrl
      ? `/api/v1/stream?url=${encodeURIComponent(imageUrl)}&type=jpg&filename=${encodeURIComponent(imageFilename)}`
      : undefined;

  return {
    id: itemId.toString(),
    type: isVideo ? "video" : "image",
    thumbnailUrl: imageUrl || primaryUrl,
    downloadUrl: `/api/v1/stream?url=${encodeURIComponent(primaryUrl)}&type=${ext}&filename=${encodeURIComponent(filename)}`,
    directUrl: primaryUrl,
    extension: ext,
    quality: isVideo ? "1080p Full HD" : "Original High Resolution",
    duration: item.video_duration,
    imageUrl: hasImage ? imageUrl : undefined,
    imageDownloadUrl: imageDownloadUrl,
    hasAudioTrack: isVideo,
  };
}

/**
 * Queries Instagram's media/info API when an optional production session is configured
 */
export async function extractWithSession(
  shortcode: string,
  sourceUrl: string,
  sessionOverride?: string | null
): Promise<ExtractedMediaData | null> {
  const headers = getInstagramSessionHeaders(sessionOverride);
  if (!headers) return null;

  try {
    const mediaId = shortcodeToMediaId(shortcode);
    const apiUrl = `https://i.instagram.com/api/v1/media/${mediaId}/info/`;

    const data = await fetchJsonWithTimeout<{ items?: InstagramRawItem[] }>(apiUrl, { headers }, 7000);
    const item = data?.items?.[0];
    if (!item) return null;

    // Check if this post is a multi-item carousel (album)
    const rawCarouselItems = item.carousel_media;
    let mediaItems: MediaItem[] = [];

    if (Array.isArray(rawCarouselItems) && rawCarouselItems.length > 0) {
      mediaItems = rawCarouselItems
        .map((subItem, idx) => parseInstagramApiItem(subItem, shortcode, idx))
        .filter((m): m is MediaItem => m !== null);
    }

    if (mediaItems.length === 0) {
      const singleItem = parseInstagramApiItem(item, shortcode);
      if (singleItem) {
        mediaItems.push(singleItem);
      }
    }

    if (mediaItems.length === 0) return null;

    const isCarousel = mediaItems.length > 1 || item.media_type === 8;
    const postType = isCarousel ? "carousel" : mediaItems[0].type;

    return {
      id: shortcode,
      shortcode,
      type: postType,
      isReel: item.product_type === "clips" || sourceUrl.includes("/reel/"),
      caption: item.caption?.text || undefined,
      author: {
        username: item.user?.username || "instagram_user",
        fullName: item.user?.full_name,
        avatarUrl: item.user?.profile_pic_url,
        isVerified: item.user?.is_verified,
      },
      metrics: {
        likes: item.like_count,
        comments: item.comment_count,
        views: item.view_count || item.play_count,
      },
      media: mediaItems,
      sourceUrl,
      timestamp: Math.floor(Date.now() / 1000),
    };
  } catch {
    return null;
  }
}

export interface InstagramReelTray {
  id?: string | number;
  items?: InstagramRawItem[];
  user?: InstagramRawItem["user"];
  title?: string;
  created_at?: number;
}

/**
 * Fetches story reels or highlight reels for specified reel IDs
 * (e.g. user ID for active stories, or highlight:ID for highlight collection)
 */
export async function fetchReelsMedia(
  reelIds: string[],
  sessionOverride?: string | null
): Promise<Record<string, InstagramReelTray> | null> {
  const headers = getInstagramSessionHeaders(sessionOverride);
  if (!headers || reelIds.length === 0) return null;

  const query = reelIds.map((id) => encodeURIComponent(id)).join(",");
  const apiUrl = `https://i.instagram.com/api/v1/feed/reels_media/?reel_ids=${query}`;
  const data = await fetchJsonWithTimeout<{ reels?: Record<string, InstagramReelTray> }>(
    apiUrl,
    { headers },
    7500
  );
  return data?.reels || null;
}

/**
 * Resolves an Instagram username to full user details including 1080x1080 HD profile picture
 * using Instagram's mobile info API with session headers.
 */
export async function fetchUserInfo(
  username: string,
  sessionOverride?: string | null
): Promise<InstagramRawItem["user"] | null> {
  const headers = getInstagramSessionHeaders(sessionOverride);
  if (!headers) return null;

  const cleanUser = username.replace(/^[@"“”]+/, "").replace(/["“”]+$/, "").trim();

  // 1. Try web_profile_info first with session headers (most direct and complete)
  const webData = await fetchJsonWithTimeout<{ data?: { user?: InstagramRawItem["user"] } }>(
    `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(cleanUser)}`,
    {
      headers: {
        ...headers,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Referer: `https://www.instagram.com/${cleanUser}/`,
      },
    },
    7000
  );
  const webUser = webData?.data?.user;
  if (webUser && (webUser.id || webUser.pk)) return webUser;

  // 2. Resolve user PK / numeric ID
  let userId: string | null = null;
  let rawFullName: string | undefined;

  const html = await fetchTextWithTimeout(
    `https://www.instagram.com/${encodeURIComponent(cleanUser)}/`,
    {
      headers: {
        ...headers,
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    },
    6500
  );

  if (html) {
    const idMatch =
      html.match(/"user_id"\s*:\s*"(\d+)"/) ||
      html.match(/"id"\s*:\s*"(\d+)"/) ||
      html.match(/"pk"\s*:\s*"(\d+)"/) ||
      html.match(/"profilePage_(\d+)"/);

    if (idMatch) userId = idMatch[1];

    const headEnd = html.indexOf("</head>");
    const headHtml = headEnd !== -1 ? html.slice(0, headEnd + 7) : html;
    const nameMatch = headHtml.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
    if (nameMatch) {
      rawFullName = nameMatch[1].split("•")[0].split("(")[0].trim();
    }
  }

  // 3. Query mobile app user info API (/users/{userId}/info/) with session
  if (userId) {
    const infoData = await fetchJsonWithTimeout<{ user?: InstagramRawItem["user"] }>(
      `https://i.instagram.com/api/v1/users/${userId}/info/`,
      { headers },
      7000
    );
    const user = infoData?.user;
    if (user) {
      return {
        id: user.pk || user.id || userId,
        pk: user.pk || user.id || userId,
        username: user.username || cleanUser,
        full_name: user.full_name || rawFullName,
        profile_pic_url: user.profile_pic_url,
        profile_pic_url_hd: user.hd_profile_pic_url_info?.url,
        hd_profile_pic_url_info: user.hd_profile_pic_url_info,
        hd_profile_pic_versions: user.hd_profile_pic_versions,
        is_verified: user.is_verified,
        is_private: user.is_private,
      };
    }
  }

  return null;
}

// ─── ANONYMOUS (NO-AUTH) EXTRACTION STRATEGIES ───────────────────────────────

const ANONYMOUS_BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "*/*",
  "Accept-Language": "en-US,en;q=0.9",
  "X-IG-App-ID": "936619743392459",
  "X-Requested-With": "XMLHttpRequest",
  Referer: "https://www.instagram.com/",
  Origin: "https://www.instagram.com",
};

const MOBILE_APP_HEADERS: Record<string, string> = {
  "User-Agent":
    "Instagram 317.0.0.34.109 Android (31/12; 440dpi; 1080x2400; Google/google; Pixel 6; oriole; oriole; en_US; 562425038)",
  "X-IG-App-ID": "567067343352427",
  "X-IG-Capabilities": "3brTvx0=",
  "X-IG-Connection-Type": "WIFI",
  Accept: "*/*",
  "Accept-Language": "en-US",
};

/**
 * Resolves an Instagram username to user details WITHOUT any session cookie.
 * Uses Instagram's web profile info endpoint with browser-like headers.
 */
export async function fetchUserInfoAnonymous(
  username: string
): Promise<InstagramRawItem["user"] | null> {
  // Strategy 1 & 2: Race web profile info API and i.instagram.com mobile API
  const raceController = new AbortController();
  try {
    const winner = await Promise.any([
      fetchJsonWithTimeout<{ data?: { user?: InstagramRawItem["user"] } }>(
        `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
        {
          headers: {
            ...ANONYMOUS_BROWSER_HEADERS,
            Referer: `https://www.instagram.com/${username}/`,
          },
        },
        7000,
        raceController.signal
      ).then((d) => {
        const u = d?.data?.user;
        if (u && (u.id || u.pk)) return u;
        throw new Error("NO_USER");
      }),
      fetchJsonWithTimeout<{ data?: { user?: InstagramRawItem["user"] } }>(
        `https://i.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
        { headers: MOBILE_APP_HEADERS },
        7000,
        raceController.signal
      ).then((d) => {
        const u = d?.data?.user;
        if (u && (u.id || u.pk)) return u;
        throw new Error("NO_USER");
      }),
    ]);
    raceController.abort();
    return winner;
  } catch {
    raceController.abort();
  }

  // Strategy 3: Scrape the public profile page using crawler headers for embedded user data
  const html = await fetchTextWithTimeout(
    `https://www.instagram.com/${encodeURIComponent(username)}/`,
    {
      headers: {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    },
    7000
  );

  if (html) {
    const pkMatch =
      html.match(/"user_id"\s*:\s*"(\d+)"/) ||
      html.match(/"id"\s*:\s*"(\d+)"/) ||
      html.match(/"pk"\s*:\s*"(\d+)"/) ||
      html.match(/"profilePage_(\d+)"/) ||
      html.match(/"owner"\s*:\s*\{\s*"id"\s*:\s*"(\d+)"/) ||
      html.match(/"logging_page_id"\s*:\s*"profilePage_(\d+)"/);

    if (pkMatch) {
      const userId = pkMatch[1];

      const infoData = await fetchJsonWithTimeout<{ user?: InstagramRawItem["user"] }>(
        `https://i.instagram.com/api/v1/users/${userId}/info/`,
        { headers: MOBILE_APP_HEADERS },
        6000
      );
      const u = infoData?.user;
      if (u) {
        return {
          id: u.pk || userId,
          pk: u.pk || userId,
          username: u.username || username,
          full_name: u.full_name,
          profile_pic_url: u.profile_pic_url,
          profile_pic_url_hd: u.hd_profile_pic_url_info?.url,
          hd_profile_pic_url_info: u.hd_profile_pic_url_info,
          hd_profile_pic_versions: u.hd_profile_pic_versions,
          is_private: u.is_private,
          is_verified: u.is_verified,
        };
      }

      const isPrivateMatch = html.match(/"is_private"\s*:\s*(true|false)/);
      const fullNameMatch = html.match(/"full_name"\s*:\s*"([^"]+)"/);
      const isVerifiedMatch = html.match(/"is_verified"\s*:\s*(true|false)/);
      const profilePicMatch = html.match(/"profile_pic_url(?:_hd)?"\s*:\s*"([^"]+)"/);

      return {
        id: userId,
        pk: userId,
        username,
        full_name: fullNameMatch?.[1]?.replace(/\\u[\dA-Fa-f]{4}/g, (m) =>
          String.fromCharCode(parseInt(m.slice(2), 16))
        ),
        is_private: isPrivateMatch?.[1] === "true",
        is_verified: isVerifiedMatch?.[1] === "true",
        profile_pic_url: profilePicMatch?.[1]
          ?.replace(/\\u0026/g, "&")
          .replace(/\\\//g, "/"),
      };
    }
  }

  return null;
}

/**
 * Fetches story/highlight reels WITHOUT any session cookie.
 * Uses multiple Instagram endpoints with browser-like and mobile-app headers.
 */
export async function fetchReelsMediaAnonymous(
  reelIds: string[]
): Promise<Record<string, InstagramReelTray> | null> {
  if (reelIds.length === 0) return null;

  const formBody = reelIds
    .map((id, i) => `reel_ids[${i}]=${encodeURIComponent(id)}`)
    .join("&");
  const webQuery = reelIds.map((id) => `reel_ids=${encodeURIComponent(id)}`).join("&");
  const mobileQuery = reelIds.map((id) => encodeURIComponent(id)).join(",");

  // Strategy 1: POST-based reels_media with form body (highest success rate)
  const postData = await fetchJsonWithTimeout<{ reels?: Record<string, InstagramReelTray> }>(
    `https://i.instagram.com/api/v1/feed/reels_media/`,
    {
      method: "POST",
      headers: {
        ...MOBILE_APP_HEADERS,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody,
    },
    7000
  );
  if (postData?.reels && Object.keys(postData.reels).length > 0) {
    return postData.reels;
  }

  // Strategy 2 & 3: Race GET www.instagram.com and GET i.instagram.com
  const raceController = new AbortController();
  try {
    const winner = await Promise.any([
      fetchJsonWithTimeout<{ reels?: Record<string, InstagramReelTray> }>(
        `https://www.instagram.com/api/v1/feed/reels_media/?${webQuery}`,
        { headers: ANONYMOUS_BROWSER_HEADERS },
        7000,
        raceController.signal
      ).then((d) => {
        if (d?.reels && Object.keys(d.reels).length > 0) return d.reels;
        throw new Error("NO_REELS");
      }),
      fetchJsonWithTimeout<{ reels?: Record<string, InstagramReelTray> }>(
        `https://i.instagram.com/api/v1/feed/reels_media/?reel_ids=${mobileQuery}`,
        { headers: MOBILE_APP_HEADERS },
        7000,
        raceController.signal
      ).then((d) => {
        if (d?.reels && Object.keys(d.reels).length > 0) return d.reels;
        throw new Error("NO_REELS");
      }),
    ]);
    raceController.abort();
    return winner;
  } catch {
    raceController.abort();
  }

  return null;
}

/**
 * Attempts to fetch a user's active stories via the dedicated user story feed endpoint.
 */
export async function fetchUserStoryFeedAnonymous(
  userId: string
): Promise<InstagramRawItem[] | null> {
  const raceController = new AbortController();
  try {
    const winner = await Promise.any([
      fetchJsonWithTimeout<{ reel?: { items?: InstagramRawItem[] }; story?: { items?: InstagramRawItem[] } }>(
        `https://i.instagram.com/api/v1/feed/user/${userId}/story/`,
        { headers: MOBILE_APP_HEADERS },
        7500,
        raceController.signal
      ).then((d) => {
        const items = d?.reel?.items || d?.story?.items;
        if (Array.isArray(items) && items.length > 0) return items;
        throw new Error("NO_STORY_ITEMS");
      }),
      fetchJsonWithTimeout<{ reel?: { items?: InstagramRawItem[] }; story?: { items?: InstagramRawItem[] } }>(
        `https://www.instagram.com/api/v1/feed/user/${userId}/story/`,
        { headers: ANONYMOUS_BROWSER_HEADERS },
        7500,
        raceController.signal
      ).then((d) => {
        const items = d?.reel?.items || d?.story?.items;
        if (Array.isArray(items) && items.length > 0) return items;
        throw new Error("NO_STORY_ITEMS");
      }),
    ]);
    raceController.abort();
    return winner;
  } catch {
    raceController.abort();
    return null;
  }
}

// ─── THIRD-PARTY SCRAPING FALLBACKS ──────────────────────────────────────────

export interface AggregatorMediaResult {
  items: Array<{
    url: string;
    type: "video" | "image";
    thumbnail?: string;
  }>;
  username?: string;
  fullName?: string;
  profilePicUrl?: string;
}

/**
 * Scrapes story media from free third-party story viewer websites in parallel,
 * returning the fastest valid response and aborting slower pending requests.
 */
export async function fetchStoriesFromAggregator(
  username: string,
  _storyId?: string
): Promise<AggregatorMediaResult | null> {
  void _storyId;
  const encodedUser = encodeURIComponent(username);
  const htmlHeaders = {
    "User-Agent": ANONYMOUS_BROWSER_HEADERS["User-Agent"],
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
  };

  const urls = [
    `https://insta-stories-viewer.com/${encodedUser}`,
    `https://storiesig.info/stories/${encodedUser}`,
    `https://anon-instastories.com/profile/${encodedUser}`,
  ];

  const raceController = new AbortController();
  try {
    const winner = await Promise.any(
      urls.map(async (url) => {
        const html = await fetchTextWithTimeout(url, { headers: htmlHeaders }, 8000, raceController.signal);
        if (!html) throw new Error("EMPTY");
        const items = extractMediaFromAggregatorHtml(html);
        if (items.length > 0) return { items, username };
        throw new Error("NO_ITEMS");
      })
    );
    raceController.abort();
    return winner;
  } catch {
    raceController.abort();
    return null;
  }
}

/**
 * Scrapes highlight media from free third-party viewer websites in parallel.
 */
export async function fetchHighlightsFromAggregator(
  highlightId: string
): Promise<AggregatorMediaResult | null> {
  const highlightUrl = `https://www.instagram.com/stories/highlights/${highlightId}/`;
  const encodedId = encodeURIComponent(highlightId);
  const htmlHeaders = {
    "User-Agent": ANONYMOUS_BROWSER_HEADERS["User-Agent"],
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  };

  const raceController = new AbortController();
  try {
    const winner = await Promise.any<AggregatorMediaResult>([
      fetchTextWithTimeout(
        `https://insta-stories-viewer.com/highlights/${encodedId}`,
        { headers: htmlHeaders },
        8000,
        raceController.signal
      ).then((html) => {
        if (!html) throw new Error("EMPTY");
        const items = extractMediaFromAggregatorHtml(html);
        if (items.length > 0) return { items };
        throw new Error("NO_ITEMS");
      }),
      fetchTextWithTimeout(
        `https://storiesig.info/highlights/${encodedId}`,
        { headers: htmlHeaders },
        8000,
        raceController.signal
      ).then((html) => {
        if (!html) throw new Error("EMPTY");
        const items = extractMediaFromAggregatorHtml(html);
        if (items.length > 0) return { items };
        throw new Error("NO_ITEMS");
      }),
      fetchTextWithTimeout(
        "https://snapinsta.app/api/ajaxSearch",
        {
          method: "POST",
          headers: {
            "User-Agent": ANONYMOUS_BROWSER_HEADERS["User-Agent"],
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "*/*",
            Origin: "https://snapinsta.app",
            Referer: "https://snapinsta.app/",
          },
          body: `q=${encodeURIComponent(highlightUrl)}`,
        },
        8000,
        raceController.signal
      ).then((text) => {
        if (!text) throw new Error("EMPTY");
        let htmlToScan = text;
        try {
          const data = JSON.parse(text) as { data?: unknown };
          if (typeof data?.data === "string") {
            htmlToScan = data.data;
          }
        } catch {
          // Raw text is HTML
        }
        const items = extractMediaFromAggregatorHtml(htmlToScan);
        if (items.length > 0) return { items };
        throw new Error("NO_ITEMS");
      }),
    ]);
    raceController.abort();
    return winner;
  } catch {
    raceController.abort();
    return null;
  }
}

/**
 * Extracts Instagram CDN media URLs from third-party viewer HTML pages.
 * Looks for common patterns: image/video tags, download links, and
 * embedded JSON data pointing to cdninstagram.com or fbcdn.net URLs.
 */
function extractMediaFromAggregatorHtml(html: string): AggregatorMediaResult["items"] {
  const foundUrls = new Set<string>();
  const items: AggregatorMediaResult["items"] = [];

  // Pattern 1: Direct CDN URLs in src/href attributes
  for (const m of html.matchAll(
    /(?:src|href|data-src|data-url|poster)=["']([^"']*(?:cdninstagram\.com|fbcdn\.net|scontent)[^"']*?)["']/gi
  )) {
    const url = cleanAggregatorUrl(m[1]);
    if (url && !foundUrls.has(url)) {
      foundUrls.add(url);
      items.push({
        url,
        type: url.includes(".mp4") || url.includes("video") ? "video" : "image",
        thumbnail: url,
      });
    }
  }

  // Pattern 2: CDN URLs in JSON data or inline scripts
  for (const m of html.matchAll(
    /["'](https?:\/\/[^"']*(?:cdninstagram\.com|fbcdn\.net|scontent)[^"']*?)["']/gi
  )) {
    const url = cleanAggregatorUrl(m[1]);
    if (url && !foundUrls.has(url) && (url.includes("/v/") || url.includes("/t51") || url.includes("/t50"))) {
      foundUrls.add(url);
      items.push({
        url,
        type: url.includes(".mp4") || url.includes("/t50") || url.includes("video") ? "video" : "image",
        thumbnail: url,
      });
    }
  }

  // Pattern 3: Download button links
  for (const m of html.matchAll(
    /(?:download|href)=["']([^"']*(?:\.mp4|\.jpg|\.jpeg|\.webp)[^"']*?)["']/gi
  )) {
    const url = cleanAggregatorUrl(m[1]);
    if (url && url.startsWith("http") && !foundUrls.has(url)) {
      foundUrls.add(url);
      items.push({
        url,
        type: url.includes(".mp4") ? "video" : "image",
        thumbnail: url,
      });
    }
  }

  return items;
}

function cleanAggregatorUrl(raw: string): string {
  return raw
    .replace(/\\u0026/g, "&")
    .replace(/&amp;/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\/g, "")
    .trim();
}

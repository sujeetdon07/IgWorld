import { ExtractedMediaData, MediaItem } from "../types/api";
import { getBrowserClient } from "./browserClient";
import { decodeHtmlEntities } from "./htmlDecoder";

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

function decodeEscapedUrl(raw: string): string {
  try {
    return (JSON.parse(`"${raw.replace(/"/g, '\\"')}"`) as string)
      .replace(/&amp;/g, "&")
      .trim();
  } catch {
    return raw
      .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
      )
      .replace(/&amp;/g, "&")
      .replace(/\\\//g, "/")
      .trim();
  }
}

function extractJsonObjectAfterKey(html: string, keyPattern: string): Record<string, unknown> | null {
  const idx = html.indexOf(keyPattern);
  if (idx === -1) return null;

  const start = html.indexOf("{", idx + keyPattern.length - 1);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  const maxEnd = Math.min(html.length, start + 32000);

  for (let i = start; i < maxEnd; i++) {
    const ch = html[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(start, i + 1)) as Record<string, unknown>;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function fetchProfileHtmlWithBrowser(username: string, timeoutMs = 5500): Promise<string | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const client = getBrowserClient();
    const res = await client.fetch(`https://www.instagram.com/${encodeURIComponent(username)}/`, {
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function parseUserFromProfileHtml(
  html: string,
  username: string
): (InstagramRawItem["user"] & { biography?: string }) | null {
  if (!html) return null;

  const xigUser = extractJsonObjectAfterKey(html, '"xig_user_by_username":{');
  const hdObj = xigUser?.hd_profile_pic_url_info as { url?: string; width?: number; height?: number } | undefined;
  const xigPic = typeof xigUser?.profile_pic_url === "string" ? xigUser.profile_pic_url : undefined;
  const xigPicHd = typeof xigUser?.profile_pic_url_hd === "string" ? xigUser.profile_pic_url_hd : undefined;

  if (xigUser && (hdObj?.url || xigPicHd || xigPic)) {
    return {
      id: typeof xigUser.pk === "string" ? xigUser.pk : typeof xigUser.id === "string" ? xigUser.id : undefined,
      pk: typeof xigUser.pk === "string" ? xigUser.pk : undefined,
      username: typeof xigUser.username === "string" ? xigUser.username : username,
      full_name: typeof xigUser.full_name === "string" ? xigUser.full_name : undefined,
      biography: typeof xigUser.biography === "string" ? xigUser.biography : undefined,
      profile_pic_url: xigPic ? decodeEscapedUrl(xigPic) : undefined,
      profile_pic_url_hd: xigPicHd ? decodeEscapedUrl(xigPicHd) : hdObj?.url ? decodeEscapedUrl(hdObj.url) : undefined,
      hd_profile_pic_url_info: hdObj?.url ? { ...hdObj, url: decodeEscapedUrl(hdObj.url) } : undefined,
      is_private: Boolean(xigUser.is_private),
      is_verified: Boolean(xigUser.is_verified),
    };
  }

  const headEnd = html.indexOf("</head>");
  const headHtml = headEnd !== -1 ? html.slice(0, headEnd + 7) : html;

  const hdObjMatch = html.match(/"hd_profile_pic_url_info"\s*:\s*\{\s*"url"\s*:\s*"([^"]+)"/);
  const hdStrMatch = html.match(/"profile_pic_url_hd"\s*:\s*"([^"]+)"/);
  const picMatch = html.match(/"profile_pic_url"\s*:\s*"([^"]+)"/);
  const ogImageMatch =
    headHtml.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
    headHtml.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i);

  const hdUrl = hdObjMatch?.[1]
    ? decodeEscapedUrl(hdObjMatch[1])
    : hdStrMatch?.[1]
      ? decodeEscapedUrl(hdStrMatch[1])
      : undefined;
  const standardUrl = picMatch?.[1]
    ? decodeEscapedUrl(picMatch[1])
    : ogImageMatch?.[1]
      ? decodeEscapedUrl(ogImageMatch[1])
      : undefined;

  if (!hdUrl && !standardUrl) return null;

  const pkMatch =
    html.match(/"user_id"\s*:\s*"(\d+)"/) ||
    html.match(/"pk"\s*:\s*"(\d+)"/) ||
    html.match(/"profilePage_(\d+)"/) ||
    html.match(/"id"\s*:\s*"(\d+)"/);
  const isPrivateMatch = html.match(/"is_private"\s*:\s*(true|false)/);
  const fullNameMatch = html.match(/"full_name"\s*:\s*"([^"]+)"/);
  const isVerifiedMatch = html.match(/"is_verified"\s*:\s*(true|false)/);
  const ogTitleMatch = headHtml.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
  const ogDescMatch = headHtml.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i);

  const rawFullName = fullNameMatch?.[1]
    ? decodeEscapedUrl(fullNameMatch[1])
    : ogTitleMatch?.[1]
      ? decodeHtmlEntities(ogTitleMatch[1].split("•")[0].split("(")[0].trim())
      : undefined;

  return {
    id: pkMatch?.[1],
    pk: pkMatch?.[1],
    username,
    full_name: rawFullName?.replace(/^[@"“”]+/, "").replace(/["“”]+$/, "").trim(),
    biography: ogDescMatch?.[1] ? decodeHtmlEntities(ogDescMatch[1]) : undefined,
    profile_pic_url: standardUrl,
    profile_pic_url_hd: hdUrl,
    hd_profile_pic_url_info: hdUrl ? { url: hdUrl, width: 1080, height: 1080 } : undefined,
    is_private: isPrivateMatch?.[1] === "true",
    is_verified: isVerifiedMatch?.[1] === "true",
  };
}

const PROFILE_PAGE_CONTENT_QUERY = "PolarisProfilePageContentQuery";
const DEFAULT_PROFILE_DOC_ID = "29367295022924226";

interface LoggedInWebContext {
  uid: string;
  cookie: string;
  csrf: string;
  dtsg: string;
  lsd: string;
  expiresAt: number;
}

const loggedInContextCache = new Map<string, LoggedInWebContext>();
let activeProfileDocId = DEFAULT_PROFILE_DOC_ID;

function mergeCookieStrings(existing: string, setCookies: string[]): string {
  const jar = new Map<string, string>();
  for (const part of existing.split(";").map((s) => s.trim()).filter(Boolean)) {
    const eq = part.indexOf("=");
    if (eq > 0) jar.set(part.slice(0, eq), part.slice(eq + 1));
  }
  for (const raw of setCookies) {
    const pair = raw.split(";")[0];
    const eq = pair.indexOf("=");
    if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
  }
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

function extractUidFromSession(sessionToken: string): string {
  try {
    return decodeURIComponent(sessionToken).match(/^(\d+):/)?.[1] || "";
  } catch {
    return sessionToken.match(/^(\d+):/)?.[1] || "";
  }
}

async function resolveLoggedInContextAndUserId(
  cleanUser: string,
  sessionToken: string,
  timeoutMs = 5000
): Promise<{ ctx: LoggedInWebContext | null; userId: string | null; html: string | null }> {
  const uid = extractUidFromSession(sessionToken);
  const baseCookie = uid ? `sessionid=${sessionToken}; ds_user_id=${uid}` : `sessionid=${sessionToken}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const client = getBrowserClient();
    const res = await client.fetch(`https://www.instagram.com/${encodeURIComponent(cleanUser)}/`, {
      signal: controller.signal,
      headers: {
        Cookie: baseCookie,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!res.ok) return { ctx: null, userId: null, html: null };

    const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
    let cookie = mergeCookieStrings(baseCookie, setCookies);
    const html = await res.text();

    const userId =
      html.match(/"profilePage_(\d+)"/)?.[1] ||
      html.match(/"profile_id":"(\d+)"/)?.[1] ||
      html.match(/"props":\{[^}]{0,300}"id":"(\d+)"/)?.[1] ||
      parseUserFromProfileHtml(html, cleanUser)?.pk?.toString() ||
      null;

    if (html.includes("not-logged-in")) {
      return { ctx: null, userId, html };
    }

    const csrf =
      cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)?.[1] ||
      html.match(/"csrf_token":"([^"]+)"/)?.[1] ||
      "";
    if (csrf && !cookie.includes("csrftoken=")) {
      cookie = `${cookie}; csrftoken=${csrf}`;
    }
    const dtsg = html.match(/"DTSGInitData",\[\],\{"token":"([^"]+)"/)?.[1] || "";
    const lsd = html.match(/"LSD",\[\],\{"token":"([^"]+)"/)?.[1] || "";

    if (!dtsg || !csrf) {
      return { ctx: null, userId, html };
    }

    const ctx: LoggedInWebContext = {
      uid: uid || "0",
      cookie,
      csrf,
      dtsg,
      lsd,
      expiresAt: Date.now() + 8 * 60_000,
    };
    loggedInContextCache.set(sessionToken, ctx);
    return { ctx, userId, html };
  } catch {
    return { ctx: null, userId: null, html: null };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function discoverProfilePageDocIdFromHtml(html: string): Promise<string | null> {
  const urls = [
    ...new Set(
      [
        ...html.matchAll(
          /https:\\?\/\\?\/static\.cdninstagram\.com\\?\/rsrc\.php[^"'\s<>]+\.js(?:\?[^"'\s<>]*)?/g
        ),
      ].map((m) => m[0].replace(/\\\//g, "/").replace(/&amp;/g, "&"))
    ),
  ];

  // Prioritize English localization / bootloader bundles where Relay operation IDs live
  const prioritized = urls.filter((u) => u.includes("/l/en_US") || u.includes("xm4pr") || u.includes("FdYTq"));
  const candidates = (prioritized.length > 0 ? prioritized : urls).slice(0, 60);

  let foundId: string | null = null;
  for (let i = 0; i < candidates.length && !foundId; i += 20) {
    await Promise.all(
      candidates.slice(i, i + 20).map(async (u) => {
        if (foundId) return;
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 3000);
        try {
          const res = await fetch(u, { signal: controller.signal });
          if (!res.ok) return;
          const js = await res.text();
          const m = js.match(/PolarisProfilePageContentQuery_instagramRelayOperation[^\n]{0,160}exports="(\d+)"/);
          if (m?.[1]) foundId = m[1];
        } catch {
          // Ignore bundle fetch errors
        } finally {
          clearTimeout(tid);
        }
      })
    );
  }
  return foundId;
}

async function queryPolarisProfileGraphql(
  ctx: LoggedInWebContext,
  userId: string,
  cleanUser: string,
  docId: string,
  timeoutMs = 4500
): Promise<{ user: (InstagramRawItem["user"] & { biography?: string }) | null; docNotFound?: boolean }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const variables = {
    enable_integrity_filters: true,
    id: userId,
    render_surface: "PROFILE",
    __relay_internal__pv__PolarisCannesGuardianExperienceEnabledrelayprovider: false,
    __relay_internal__pv__PolarisCASB976ProfileEnabledrelayprovider: false,
    __relay_internal__pv__PolarisProfileInformTreatmentBannerEnabledrelayprovider: false,
    __relay_internal__pv__PolarisWebSchoolsEnabledrelayprovider: false,
    __relay_internal__pv__PolarisProfileRingsGradientEnabledrelayprovider: false,
    __relay_internal__pv__PolarisDSA16EntrypointEnabledrelayprovider: false,
    __relay_internal__pv__PolarisRepostsConsumptionEnabledrelayprovider: false,
    __relay_internal__pv__PolarisShortDramaEnabledrelayprovider: false,
  };

  try {
    const client = getBrowserClient();
    const res = await client.fetch("https://www.instagram.com/api/graphql", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Cookie: ctx.cookie,
        "X-CSRFToken": ctx.csrf,
        "X-FB-LSD": ctx.lsd,
        "X-IG-App-ID": "936619743392459",
        "X-FB-Friendly-Name": PROFILE_PAGE_CONTENT_QUERY,
        "Content-Type": "application/x-www-form-urlencoded",
        Origin: "https://www.instagram.com",
        Referer: `https://www.instagram.com/${encodeURIComponent(cleanUser)}/`,
      },
      body: new URLSearchParams({
        av: ctx.uid,
        __user: "0",
        __a: "1",
        fb_dtsg: ctx.dtsg,
        lsd: ctx.lsd,
        fb_api_caller_class: "RelayModern",
        fb_api_req_friendly_name: PROFILE_PAGE_CONTENT_QUERY,
        variables: JSON.stringify(variables),
        server_timestamps: "true",
        doc_id: docId,
      }).toString(),
    });

    if (!res.ok) return { user: null };
    const text = await res.text();
    const parsed = JSON.parse(text) as {
      data?: { user?: InstagramRawItem["user"] & { biography?: string } };
      errors?: Array<{ message?: string }>;
    };

    const errMsg = parsed?.errors?.[0]?.message || "";
    if (errMsg.includes("was not found") || errMsg.includes("missing_required_variable_value")) {
      return { user: null, docNotFound: true };
    }

    const u = parsed?.data?.user;
    if (!u || (!u.hd_profile_pic_url_info?.url && !u.profile_pic_url && !u.profile_pic_url_hd)) {
      return { user: null };
    }

    return {
      user: {
        id: u.pk || u.id || userId,
        pk: u.pk || u.id || userId,
        username: u.username || cleanUser,
        full_name: u.full_name,
        biography: u.biography,
        profile_pic_url: u.profile_pic_url,
        profile_pic_url_hd: u.profile_pic_url_hd || u.hd_profile_pic_url_info?.url,
        hd_profile_pic_url_info: u.hd_profile_pic_url_info,
        hd_profile_pic_versions: u.hd_profile_pic_versions,
        is_verified: u.is_verified,
        is_private: u.is_private,
      },
    };
  } catch {
    return { user: null };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Resolves an Instagram username to full user details including 1080x1080 HD profile picture
 * using Instagram's authenticated web GraphQL query and mobile API fallbacks.
 */
export async function fetchUserInfo(
  username: string,
  sessionOverride?: string | null
): Promise<(InstagramRawItem["user"] & { biography?: string }) | null> {
  const headers = getInstagramSessionHeaders(sessionOverride);
  if (!headers) return null;

  const cleanUser = username.replace(/^[@"“”]+/, "").replace(/["“”]+$/, "").trim();
  const sessionToken = headers.Cookie.match(/sessionid=([^;]+)/)?.[1]?.trim() || "";

  let userId: string | null = null;
  let parsedFromHtml: (InstagramRawItem["user"] & { biography?: string }) | null = null;
  let ctx: LoggedInWebContext | null = null;
  let html: string | null = null;

  const cachedCtx = sessionToken ? loggedInContextCache.get(sessionToken) : undefined;
  if (cachedCtx && cachedCtx.expiresAt > Date.now()) {
    ctx = cachedCtx;
    html = await fetchProfileHtmlWithBrowser(cleanUser, 4500);
    parsedFromHtml = html ? parseUserFromProfileHtml(html, cleanUser) : null;
    userId = parsedFromHtml?.pk?.toString() || parsedFromHtml?.id?.toString() || null;
  } else if (sessionToken) {
    const resolved = await resolveLoggedInContextAndUserId(cleanUser, sessionToken, 5000);
    ctx = resolved.ctx;
    userId = resolved.userId;
    html = resolved.html;
    if (html) parsedFromHtml = parseUserFromProfileHtml(html, cleanUser);
  }

  // 1. Authenticated Web GraphQL (PolarisProfilePageContentQuery -> full 1080x1080 hd_profile_pic_url_info)
  if (ctx && userId) {
    const gqlRes = await queryPolarisProfileGraphql(ctx, userId, cleanUser, activeProfileDocId);
    if (gqlRes.user) return gqlRes.user;

    if (gqlRes.docNotFound) {
      const freshHtml = html || (await resolveLoggedInContextAndUserId(cleanUser, sessionToken, 4500)).html;
      if (freshHtml) {
        const discoveredId = await discoverProfilePageDocIdFromHtml(freshHtml);
        if (discoveredId && discoveredId !== activeProfileDocId) {
          activeProfileDocId = discoveredId;
          const retryRes = await queryPolarisProfileGraphql(ctx, userId, cleanUser, discoveredId);
          if (retryRes.user) return retryRes.user;
        }
      }
    }
  }

  // 2. Fallback: web_profile_info with session headers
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
    3000
  );
  const webUser = webData?.data?.user;
  if (webUser && (webUser.id || webUser.pk)) return webUser;

  // 3. Fallback: Query mobile app user info API (/users/{userId}/info/) with session
  if (userId) {
    const infoData = await fetchJsonWithTimeout<{ user?: InstagramRawItem["user"] }>(
      `https://i.instagram.com/api/v1/users/${userId}/info/`,
      { headers },
      3000
    );
    const user = infoData?.user;
    if (user) {
      return {
        id: user.pk || user.id || userId,
        pk: user.pk || user.id || userId,
        username: user.username || cleanUser,
        full_name: user.full_name || parsedFromHtml?.full_name,
        biography: parsedFromHtml?.biography,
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
 * Resolves an Instagram username to public user details WITHOUT a session cookie.
 * Uses Chrome-TLS SSR extraction first (~500ms) with crawler fallback.
 */
export async function fetchUserInfoAnonymous(
  username: string
): Promise<(InstagramRawItem["user"] & { biography?: string }) | null> {
  const cleanUser = username.replace(/^[@"“”]+/, "").replace(/["“”]+$/, "").trim();

  // Primary: Chrome-TLS SSR page (embeds xig_user_by_username & og:image in ~500ms)
  const ssrHtml = await fetchProfileHtmlWithBrowser(cleanUser, 5500);
  const ssrUser = ssrHtml ? parseUserFromProfileHtml(ssrHtml, cleanUser) : null;
  if (ssrUser && (ssrUser.hd_profile_pic_url_info?.url || ssrUser.profile_pic_url_hd || ssrUser.profile_pic_url)) {
    return ssrUser;
  }

  // Fallback: Crawler User-Agent SSR page
  const crawlerHtml = await fetchTextWithTimeout(
    `https://www.instagram.com/${encodeURIComponent(cleanUser)}/`,
    {
      headers: {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    },
    5500
  );
  if (crawlerHtml) {
    const crawlerUser = parseUserFromProfileHtml(crawlerHtml, cleanUser);
    if (crawlerUser) return crawlerUser;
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

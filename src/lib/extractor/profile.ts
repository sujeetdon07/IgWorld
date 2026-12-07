import { ExtractedMediaData, MediaItem } from "../types/api";
import { fetchUserInfo, fetchUserInfoAnonymous } from "./directApi";

function cleanCdnUrl(rawUrl: string): string {
  let cleaned = rawUrl;
  try {
    if (cleaned.includes("\\u")) {
      cleaned = cleaned.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
      );
    }
  } catch {
    // Ignore
  }
  return cleaned
    .replace(/\\u0026/g, "&")
    .replace(/\\u00253D/g, "%3D")
    .replace(/&amp;/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\/g, "")
    .trim();
}

interface UserInfoCandidate {
  username?: string;
  full_name?: string;
  profile_pic_url?: string;
  profile_pic_url_hd?: string;
  hd_profile_pic_url_info?: { url?: string; width?: number; height?: number };
  hd_profile_pic_versions?: Array<{ url?: string; width?: number; height?: number }>;
  is_verified?: boolean;
}

function detectDimensionsFromUrl(url: string, fallbackHd: boolean): { width: number; height: number; isHd: boolean } {
  const sizeMatch = url.match(/[?&]stp=[^&]*?[ps](\d{2,4})x(\d{2,4})/i) || url.match(/\/[ps](\d{2,4})x(\d{2,4})\//i);
  if (sizeMatch) {
    const width = parseInt(sizeMatch[1], 10);
    const height = parseInt(sizeMatch[2], 10);
    if (!Number.isNaN(width) && !Number.isNaN(height) && width > 0 && height > 0) {
      return { width, height, isHd: fallbackHd || width >= 640 };
    }
  }
  return fallbackHd
    ? { width: 1080, height: 1080, isHd: true }
    : { width: 1080, height: 1080, isHd: true };
}

function extractBestAvatarFromUser(
  userInfo: UserInfoCandidate
): { url: string; isHd: boolean; width: number; height: number } | null {
  if (!userInfo) return null;

  // 1. Official Instagram HD profile pic object (1080x1080)
  const hdInfo = userInfo.hd_profile_pic_url_info;
  if (hdInfo?.url && hdInfo.url.startsWith("http")) {
    const cleaned = cleanCdnUrl(hdInfo.url);
    return {
      url: cleaned,
      isHd: true,
      width: hdInfo.width || 1080,
      height: hdInfo.height || 1080,
    };
  }

  // 2. HD profile pic versions array (find largest without mutating/sorting full array)
  const versions = userInfo.hd_profile_pic_versions;
  if (Array.isArray(versions) && versions.length > 0) {
    let bestVersion = versions[0];
    let bestArea = (bestVersion?.width || 0) * (bestVersion?.height || 0);
    for (let i = 1; i < versions.length; i++) {
      const candidate = versions[i];
      const area = (candidate?.width || 0) * (candidate?.height || 0);
      if (area > bestArea) {
        bestArea = area;
        bestVersion = candidate;
      }
    }
    if (bestVersion?.url && bestVersion.url.startsWith("http")) {
      const cleaned = cleanCdnUrl(bestVersion.url);
      return {
        url: cleaned,
        isHd: true,
        width: bestVersion.width || 1080,
        height: bestVersion.height || 1080,
      };
    }
  }

  // 3. profile_pic_url_hd
  if (userInfo.profile_pic_url_hd && userInfo.profile_pic_url_hd.startsWith("http")) {
    const cleaned = cleanCdnUrl(userInfo.profile_pic_url_hd);
    const dims = detectDimensionsFromUrl(cleaned, true);
    return {
      url: cleaned,
      ...dims,
    };
  }

  // 4. Standard profile_pic_url fallback (inspect stp= crop param instead of assuming 150x150)
  if (userInfo.profile_pic_url && userInfo.profile_pic_url.startsWith("http")) {
    const cleaned = cleanCdnUrl(userInfo.profile_pic_url);
    const dims = detectDimensionsFromUrl(cleaned, false);
    return {
      url: cleaned,
      ...dims,
    };
  }

  return null;
}

/**
 * Probes the CDN upstream to obtain the exact file size (Content-Length) of the profile image
 */
async function probeFileSize(url: string): Promise<string | undefined> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 700);

  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Referer: "https://www.instagram.com/",
      },
    });

    if (res.ok) {
      const cl = res.headers.get("content-length");
      if (cl) {
        const bytes = parseInt(cl, 10);
        if (!isNaN(bytes) && bytes > 0) {
          return bytes >= 1024 * 1024
            ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
            : `${(bytes / 1024).toFixed(1)} KB`;
        }
      }
    }
  } catch {
    // Non-fatal
  } finally {
    clearTimeout(timeout);
  }
  return undefined;
}

async function buildProfileResult(params: {
  cleanUser: string;
  avatarUrl: string;
  isHd: boolean;
  width: number;
  height: number;
  sourceUrl: string;
  fullName?: string;
  isVerified?: boolean;
  caption?: string;
}): Promise<ExtractedMediaData> {
  const { cleanUser, avatarUrl, isHd, sourceUrl, fullName, isVerified, caption } = params;
  const formattedSize = await probeFileSize(avatarUrl);
  const w = params.width || (isHd ? 1080 : 150);
  const h = params.height || (isHd ? 1080 : 150);
  const streamUrl = `/api/v1/stream?url=${encodeURIComponent(avatarUrl)}&type=jpg&filename=${encodeURIComponent(`${cleanUser}_profile_${w}x${h}.jpg`)}`;

  const mediaItem: MediaItem = {
    id: `profile_${cleanUser}`,
    type: "image",
    thumbnailUrl: avatarUrl,
    downloadUrl: streamUrl,
    directUrl: avatarUrl,
    imageUrl: avatarUrl,
    imageDownloadUrl: streamUrl,
    extension: "jpg",
    quality: isHd
      ? `Original HD (${w}×${h}${formattedSize ? ` • ${formattedSize}` : ""})`
      : `Profile Photo (${w}×${h})`,
    width: w,
    height: h,
    formattedSize,
  };

  return {
    id: `profile_${cleanUser}`,
    shortcode: cleanUser,
    type: "profile",
    caption: caption || `Profile picture for @${cleanUser}`,
    author: {
      username: cleanUser,
      fullName,
      avatarUrl,
      isVerified,
    },
    media: [mediaItem],
    sourceUrl,
    timestamp: Math.floor(Date.now() / 1000),
  };
}

/**
 * Extracts public profile details and original/HD avatar image in original aspect ratio
 */
export async function extractProfileData(
  username: string,
  sourceUrl: string,
  sessionOverride?: string | null
): Promise<ExtractedMediaData | null> {
  const cleanUser = username.replace(/^[@"“”]+/, "").replace(/["“”]+$/, "").trim();

  // Run authenticated HD lookup and fast Chrome-TLS anonymous SSR lookup in parallel.
  // Prefers HD 1080x1080 if authenticated lookup succeeds; falls back to anonymous SSR (~500ms) with zero waterfall delay.
  const [sessionResult, anonResult] = await Promise.allSettled([
    fetchUserInfo(cleanUser, sessionOverride),
    fetchUserInfoAnonymous(cleanUser),
  ]);

  const candidates = [
    sessionResult.status === "fulfilled" ? sessionResult.value : null,
    anonResult.status === "fulfilled" ? anonResult.value : null,
  ];

  let chosenUser: (UserInfoCandidate & { biography?: string }) | null = null;
  let chosenBest: { url: string; isHd: boolean; width: number; height: number } | null = null;

  for (const candidate of candidates) {
    if (!candidate) continue;
    const best = extractBestAvatarFromUser(candidate);
    if (!best) continue;
    if (!chosenBest || best.width * best.height > chosenBest.width * chosenBest.height) {
      chosenBest = best;
      chosenUser = candidate;
    }
  }

  if (!chosenBest || !chosenUser) {
    return null;
  }

  return buildProfileResult({
    cleanUser,
    avatarUrl: chosenBest.url,
    isHd: chosenBest.isHd,
    width: chosenBest.width,
    height: chosenBest.height,
    sourceUrl,
    fullName: chosenUser.full_name,
    isVerified: chosenUser.is_verified,
    caption: chosenUser.biography,
  });
}

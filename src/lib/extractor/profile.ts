import { ExtractedMediaData, MediaItem } from "../types/api";
import { decodeHtmlEntities } from "./htmlDecoder";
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

function extractBestAvatarFromUser(
  userInfo: UserInfoCandidate
): { url: string; isHd: boolean; width: number; height: number } | null {
  if (!userInfo) return null;

  // 1. Official Instagram HD profile pic object (1080x1080)
  const hdInfo = userInfo.hd_profile_pic_url_info;
  if (hdInfo?.url && hdInfo.url.startsWith("http")) {
    return {
      url: cleanCdnUrl(hdInfo.url),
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
      return {
        url: cleanCdnUrl(bestVersion.url),
        isHd: true,
        width: bestVersion.width || 1080,
        height: bestVersion.height || 1080,
      };
    }
  }

  // 3. profile_pic_url_hd
  if (userInfo.profile_pic_url_hd && userInfo.profile_pic_url_hd.startsWith("http")) {
    return {
      url: cleanCdnUrl(userInfo.profile_pic_url_hd),
      isHd: true,
      width: 1080,
      height: 1080,
    };
  }

  // 4. Standard profile_pic_url fallback
  if (userInfo.profile_pic_url && userInfo.profile_pic_url.startsWith("http")) {
    return {
      url: cleanCdnUrl(userInfo.profile_pic_url),
      isHd: false,
      width: 150,
      height: 150,
    };
  }

  return null;
}

/**
 * Probes the CDN upstream to obtain the exact file size (Content-Length) of the profile image
 */
async function probeFileSize(url: string): Promise<string | undefined> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);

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

  // Strategy 1: Session API (Resolves user PK and fetches official 1080x1080 HD profile picture)
  try {
    const userInfo = await fetchUserInfo(cleanUser, sessionOverride);
    if (userInfo) {
      const best = extractBestAvatarFromUser(userInfo as UserInfoCandidate);
      if (best) {
        return buildProfileResult({
          cleanUser,
          avatarUrl: best.url,
          isHd: best.isHd,
          width: best.width,
          height: best.height,
          sourceUrl,
          fullName: userInfo.full_name,
          isVerified: userInfo.is_verified,
        });
      }
    }
  } catch (err) {
    console.warn("Direct user info lookup fallback:", err);
  }

  // Strategy 2: Anonymous Web Profile Info API
  try {
    const anonUserInfo = await fetchUserInfoAnonymous(cleanUser);
    if (anonUserInfo) {
      const best = extractBestAvatarFromUser(anonUserInfo as UserInfoCandidate);
      if (best) {
        return buildProfileResult({
          cleanUser,
          avatarUrl: best.url,
          isHd: best.isHd,
          width: best.width,
          height: best.height,
          sourceUrl,
          fullName: anonUserInfo.full_name,
          isVerified: anonUserInfo.is_verified,
        });
      }
    }
  } catch (err) {
    console.warn("Anonymous profile API lookup fallback:", err);
  }

  // Strategy 3: Public Web Scraper with Facebook Crawler User-Agent
  const targetUrl = `https://www.instagram.com/${cleanUser}/`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7500);

  try {
    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      return null;
    }

    const html = await response.text();
    const headEnd = html.indexOf("</head>");
    const headHtml = headEnd !== -1 ? html.slice(0, headEnd + 7) : html;

    let bestAvatarUrl: string | null = null;
    let isHd = false;

    const hdObjMatch = html.match(/"hd_profile_pic_url_info"\s*:\s*\{\s*"url"\s*:\s*"([^"]+)"/);
    if (hdObjMatch && hdObjMatch[1].startsWith("http")) {
      bestAvatarUrl = cleanCdnUrl(hdObjMatch[1]);
      isHd = true;
    }

    if (!bestAvatarUrl) {
      const hdStrMatch = html.match(/"profile_pic_url_hd"\s*:\s*"([^"]+)"/);
      if (hdStrMatch && hdStrMatch[1].startsWith("http")) {
        bestAvatarUrl = cleanCdnUrl(hdStrMatch[1]);
        isHd = true;
      }
    }

    if (!bestAvatarUrl) {
      const userPicMatch = html.match(/"profile_pic_url"\s*:\s*"([^"]+)"/);
      if (userPicMatch && userPicMatch[1].startsWith("http")) {
        bestAvatarUrl = cleanCdnUrl(userPicMatch[1]);
      }
    }

    if (!bestAvatarUrl) {
      const ogImageMatch =
        headHtml.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
        headHtml.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i);
      if (ogImageMatch && ogImageMatch[1].startsWith("http")) {
        bestAvatarUrl = cleanCdnUrl(ogImageMatch[1]);
      }
    }

    if (!bestAvatarUrl || !bestAvatarUrl.startsWith("http")) return null;

    const ogTitleMatch = headHtml.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
    const ogDescMatch = headHtml.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i);

    const rawCaption = ogDescMatch ? ogDescMatch[1] : `Profile picture for @${cleanUser}`;
    const rawFullName = ogTitleMatch ? ogTitleMatch[1].split("•")[0].trim() : cleanUser;

    const cleanCaption = decodeHtmlEntities(rawCaption);
    const cleanFullName = decodeHtmlEntities(rawFullName)
      .replace(/^[@"“”]+/, "")
      .replace(/["“”]+$/, "")
      .trim();

    return buildProfileResult({
      cleanUser,
      avatarUrl: bestAvatarUrl,
      isHd,
      width: isHd ? 1080 : 150,
      height: isHd ? 1080 : 150,
      sourceUrl,
      fullName: cleanFullName,
      caption: cleanCaption,
    });
  } catch (err) {
    console.error("Profile extraction failed:", err);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

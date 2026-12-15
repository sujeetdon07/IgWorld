import { ExtractedMediaData } from "../types/api";
import { safeFetchWithRedirects } from "../security/ssrf";
import { fetchUserInfo, fetchUserInfoAnonymous } from "./directApi";
import { providerProfile } from "./publicProvider";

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

type Profile = NonNullable<Awaited<ReturnType<typeof fetchUserInfoAnonymous>>>;

function avatarOptions(user: Profile) {
  const versions = [
    user.hd_profile_pic_url_info,
    ...(user.hd_profile_pic_versions || []),
    { url: user.profile_pic_url_hd },
    { url: user.profile_pic_url },
  ];
  return versions.flatMap((version) => {
    if (!version?.url) return [];
    const url = cleanCdnUrl(version.url);
    const size = url.match(/[ps](\d{2,4})x(\d{2,4})(?:[_.&/]|$)/i);
    const width = version.width || Number(size?.[1]) || undefined;
    const height = version.height || Number(size?.[2]) || undefined;
    const hd = version.url !== user.profile_pic_url;
    return [{ url, width, height, score: (width && height ? width * height : hd ? 1024 * 1024 : 0) }];
  });
}

// Reject expired signatures and HTML error pages before advertising a download.
// A range GET uses the same delivery path as a download, even on CDNs that reject HEAD.
async function checkAvatar(url: string) {
  try {
    const response = await safeFetchWithRedirects(url, {
      signal: AbortSignal.timeout(2200),
      headers: { Range: "bytes=0-0", Referer: "https://www.instagram.com/" },
    });
    void response.body?.cancel().catch(() => {});
    if (!response.ok || !/^image\/(jpeg|png|webp|avif)\b/i.test(response.headers.get("content-type") || "")) return null;
    const bytes = Number(response.status === 206
      ? response.headers.get("content-range")?.split("/")[1]
      : response.headers.get("content-length"));
    return { formattedSize: bytes > 0 ? (bytes / 1024).toFixed(1) + " KB" : undefined };
  } catch {
    return null;
  }
}

export async function extractProfileData(
  username: string,
  sourceUrl: string
): Promise<ExtractedMediaData | null> {
  const cleanUser = username.replace(/^@/, "").trim().toLowerCase();
  // A slow optional HD lookup must not hold a working public avatar past the API deadline.
  const configured = fetchUserInfo(cleanUser).catch(() => null);
  const publicUser = await fetchUserInfoAnonymous(cleanUser);
  if (publicUser?.is_private) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const configuredUser = await Promise.race([
    configured,
    new Promise<null>(resolve => {
      timer = setTimeout(() => resolve(null), publicUser?.profile_pic_url ? 2500 : 6000);
    }),
  ]).finally(() => clearTimeout(timer));
  const profiles = [publicUser, configuredUser].filter((user): user is Profile =>
    Boolean(user && (!user.username || user.username.toLowerCase() === cleanUser))
  );
  if (profiles.some(user => user.is_private)) return null;

  if (!profiles.some(user => user.hd_profile_pic_url_info?.url || user.hd_profile_pic_versions?.length)) {
    const extra = await providerProfile(cleanUser);
    if (extra) profiles.push(extra);
  }
  const options = profiles.flatMap(user => avatarOptions(user).map(option => ({ ...option, user })))
    .sort((a, b) => b.score - a.score);
  const tried = new Set<string>();
  for (const { url, width, height, user } of options) {
    if (tried.has(url)) continue;
    tried.add(url);
    const info = await checkAvatar(url);
    if (!info) continue;

    const downloadUrl = `/api/v1/stream?url=${encodeURIComponent(url)}&type=jpg&filename=${encodeURIComponent(cleanUser)}_profile.jpg`;
    const id = "profile_" + cleanUser;
    return {
      id,
      shortcode: cleanUser,
      type: "profile",
      caption: user.biography || `Profile picture for @${cleanUser}`,
      author: { username: cleanUser, fullName: user.full_name, avatarUrl: url, isVerified: user.is_verified },
      media: [{
        id, type: "image", thumbnailUrl: url, directUrl: url, imageUrl: url,
        downloadUrl, imageDownloadUrl: downloadUrl, extension: "jpg",
        quality: width && height ? `${width}×${height}` : "Profile photo",
        width, height, formattedSize: info.formattedSize,
      }],
      sourceUrl,
      timestamp: Math.floor(Date.now() / 1000),
    };
  }
  return null;
}

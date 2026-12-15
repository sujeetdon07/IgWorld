import type { InstagramRawItem } from "./directApi";

// Optional server-only lookup. Never forward visitor headers, credentials or share tokens.
async function lookup(path: "by/username" | "stories/by/username", username: string): Promise<unknown> {
  const key = process.env.HIKERAPI_ACCESS_KEY?.trim();
  if (!key || !/^[a-z0-9_.]{1,30}$/i.test(username)) return null;
  try {
    const endpoint = new URL("https://api.hikerapi.com/v1/user/" + path);
    endpoint.searchParams.set("username", username);
    const response = await fetch(endpoint, {
      headers: { "x-access-key": key, Accept: "application/json" },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
}

function mediaUrl(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
        /\.(cdninstagram\.com|fbcdn\.net)$/.test(url.hostname)) return url.href;
  } catch {
    return;
  }
}

function publicOwner(value: unknown, username: string) {
  if (!value || typeof value !== "object" || !("username" in value) ||
      typeof value.username !== "string" || value.username.toLowerCase() !== username.toLowerCase() ||
      !("is_private" in value) || value.is_private !== false) return null;
  return {
    username,
    is_private: false,
    profile_pic_url: mediaUrl("profile_pic_url" in value && value.profile_pic_url),
    profile_pic_url_hd: mediaUrl("profile_pic_url_hd" in value && value.profile_pic_url_hd),
  };
}

export async function providerProfile(username: string) {
  return publicOwner(await lookup("by/username", username), username);
}

export async function providerStories(username: string): Promise<InstagramRawItem[]> {
  const data = await lookup("stories/by/username", username);
  if (!Array.isArray(data)) return [];
  const items: InstagramRawItem[] = [];
  for (const story of data) {
    const owner = publicOwner(story?.user, username);
    if (!owner || typeof story.pk !== "string" || !/^\d+$/.test(story.pk)) continue;
    const timestamp = Date.parse(story.taken_at);
    if (!Number.isFinite(timestamp) || timestamp <= Date.now() - 86_400_000 || timestamp > Date.now() + 60_000) continue;
    const image = mediaUrl(story.thumbnail_url);
    const video = mediaUrl(story.video_url);
    if (story.media_type === 2 ? !video : story.media_type !== 1 || !image) continue;
    items.push({
      pk: story.pk, user: owner, media_type: story.media_type,
      video_url: story.media_type === 2 ? video : undefined,
      display_uri: image, taken_at: Math.floor(timestamp / 1000),
    });
  }
  return items;
}

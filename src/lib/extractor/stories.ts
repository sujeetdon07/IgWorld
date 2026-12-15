import { ExtractedMediaData, MediaItem } from "../types/api";
import { ParsedInstagramUrl } from "../security/sanitize";
import { createInstagramError, InstagramExtractionError } from "./errors";
import { providerStories } from "./publicProvider";
import {
  fetchUserInfo,
  fetchUserInfoAnonymous,
  fetchReelsMedia,
  fetchReelsMediaAnonymous,
  fetchUserStoryFeedAnonymous,
  parseInstagramApiItem,
  InstagramRawItem,
} from "./directApi";

export type StoryExtractionResult =
  | { success: true; data: ExtractedMediaData }
  | InstagramExtractionError;

/**
 * Retrieves a public Instagram Story without an account session.
 * Only use Story items associated with the requested account.
 */
export async function getStory(
  parsed: ParsedInstagramUrl,
  safeUrl: string
): Promise<StoryExtractionResult> {
  const username = parsed.username;
  if (!username) {
    return createInstagramError(
      "INVALID_URL",
      "Missing username in Instagram Story link.",
      "A Story URL must look like https://www.instagram.com/stories/username/ or https://www.instagram.com/stories/username/123456789/.",
      "story"
    );
  }

  // Validate username characters
  if (!/^[A-Za-z0-9_.-]+$/.test(username)) {
    return createInstagramError(
      "INVALID_USERNAME",
      `Invalid username "${username}".`,
      "Instagram usernames may only contain alphanumeric characters, underscores, and periods.",
      "story"
    );
  }

  const user = await fetchUserInfoAnonymous(username);
  if (user?.is_private) {
    return createInstagramError("CONTENT_PRIVATE", `@${username} is a private account.`, undefined, "story");
  }

  let previousError: InstagramExtractionError | undefined;
  const userId = String(user?.pk || user?.id || "");
  if (user && /^\d+$/.test(userId)) {
    const reels = await fetchReelsMediaAnonymous([userId], true);
    const tray = reels?.[userId];
    if (tray?.user?.is_private) return createInstagramError("CONTENT_PRIVATE", undefined, undefined, "story");
    const result = processStoryItems(tray?.items, parsed, safeUrl, username, tray?.user || user);
    if (result?.success) return result;

    const feed = await fetchUserStoryFeedAnonymous(userId);
    const fallback = processStoryItems(feed, parsed, safeUrl, username, user);
    if (fallback?.success) return fallback;
    previousError = result || fallback || undefined;
  }

  const extra = await providerStories(username);
  const providerResult = processStoryItems(extra, parsed, safeUrl, username, extra[0]?.user || { username });
  if (providerResult?.success) return providerResult;

  // Only an explicitly public profile can use the optional configured lookup.
  const configuredUser = await fetchUserInfo(username);
  if (configuredUser?.is_private) return createInstagramError("CONTENT_PRIVATE", undefined, undefined, "story");
  const configuredId = String(configuredUser?.pk || configuredUser?.id || "");
  if (configuredUser?.is_private === false && /^\d+$/.test(configuredId)) {
    const reels = await fetchReelsMedia([configuredId]);
    const result = processStoryItems(reels?.[configuredId]?.items, parsed, safeUrl, username, configuredUser);
    if (result) return result;
  }

  if (previousError) return previousError;
  // Viewer HTML may contain avatars or ads with no associated Story ID.
  // Never substitute those images for a requested Story.
  return createInstagramError(
    "CONTENT_UNAVAILABLE",
    `Instagram did not return an active public Story for @${username}.`,
    "Check that the Story is still live and visible without signing in. If it was saved to Highlights, paste the Highlight link instead.",
    "story"
  );
}

function processStoryItems(
  items: InstagramRawItem[] | undefined | null,
  parsed: ParsedInstagramUrl,
  safeUrl: string,
  username: string,
  userInfo: NonNullable<InstagramRawItem["user"]>
): StoryExtractionResult | null {
  if (!items?.length) return null;
  if (userInfo.username && userInfo.username.toLowerCase() !== username.toLowerCase()) return null;
  const targetItems = items.filter(item => {
    if (item.user?.is_private || (item.user?.username && item.user.username.toLowerCase() !== username.toLowerCase())) return false;
    return !parsed.storyId || [item.pk, item.id].some(id => String(id ?? "").split("_")[0] === parsed.storyId);
  });
  if (!targetItems.length) return createInstagramError("STORY_NOT_FOUND", undefined, undefined, "story");

  // Convert items to MediaItem
  const mediaItems: MediaItem[] = [];
  for (const item of targetItems) {
    const parsedItem = parseInstagramApiItem(item, parsed.storyId || username);
    if (parsedItem) {
      mediaItems.push(parsedItem);
    }
  }

  if (mediaItems.length === 0) {
    return createInstagramError(
      "UNSUPPORTED_MEDIA",
      "Unable to extract supported media from this Story.",
      "The story format may not be supported.",
      "story"
    );
  }

  return {
    success: true,
    data: {
      id: parsed.storyId || `story_${username}`,
      shortcode: parsed.storyId || username,
      type: "story",
      isReel: false,
      caption: `Instagram Story by @${username}`,
      author: {
        username,
        fullName: userInfo.full_name,
        avatarUrl: userInfo.profile_pic_url_hd || userInfo.profile_pic_url,
        isVerified: userInfo.is_verified,
      },
      media: mediaItems,
      sourceUrl: safeUrl,
      timestamp: targetItems[0]?.taken_at || Math.floor(Date.now() / 1000),
    },
  };
}

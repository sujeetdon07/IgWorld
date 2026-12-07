import { ExtractedMediaData } from "../types/api";
import { getBrowserClient } from "./browserClient";
import { InstagramRawItem, parseInstagramApiItem, shortcodeToMediaId } from "./directApi";

const WEB_APP_ID = "936619743392459";
const LOGGED_OUT_DOC_ID = "27130156389949648";
const LOGGED_OUT_QUERY = "PolarisLoggedOutDesktopWWWPostRootContentQuery";

interface LoggedOutSession {
  lsd: string;
  cookie: string;
  csrf: string;
  expires: number;
}

let cachedSession: LoggedOutSession | null = null;
let inFlightSessionPromise: Promise<LoggedOutSession | null> | null = null;

function mergeCookies(existing: string, setCookie: string[]): string {
  const jar = new Map<string, string>();
  for (const part of existing.split(";").map((p) => p.trim()).filter(Boolean)) {
    const eq = part.indexOf("=");
    if (eq > 0) jar.set(part.slice(0, eq), part.slice(eq + 1));
  }
  for (const cookie of setCookie) {
    const pair = cookie.split(";")[0];
    const eq = pair.indexOf("=");
    if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
  }
  return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

async function getLoggedOutSession(): Promise<LoggedOutSession | null> {
  if (cachedSession && cachedSession.expires > Date.now()) return cachedSession;
  if (inFlightSessionPromise) return inFlightSessionPromise;

  inFlightSessionPromise = (async () => {
    const response = await getBrowserClient().fetch("https://www.instagram.com/");
    const html = await response.text();
    const lsd =
      html.match(/"LSD",\[\],\{"token":"([^"]+)"/)?.[1] ||
      html.match(/"lsd":"([^"]+)"/)?.[1] ||
      "";
    const setCookie = response.headers.getSetCookie?.() || [];
    const cookie = mergeCookies("", setCookie);
    const csrf = cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)?.[1] || "";

    if (!lsd || !csrf) return null;

    cachedSession = {
      lsd,
      cookie,
      csrf,
      expires: Date.now() + 90_000,
    };
    return cachedSession;
  })().finally(() => {
    inFlightSessionPromise = null;
  });

  return inFlightSessionPromise;
}

/**
 * Fetches a public post or Reel through Instagram's logged-out web GraphQL
 * query. The shortcode must already be the canonical media code, not a /share/ token.
 */
export async function extractFromPublicGraphql(
  shortcode: string,
  sourceUrl: string
): Promise<ExtractedMediaData | null> {
  try {
    const session = await getLoggedOutSession();
    if (!session) return null;

    const mediaId = shortcodeToMediaId(shortcode);
    const body = new URLSearchParams({
      lsd: session.lsd,
      fb_api_caller_class: "RelayModern",
      fb_api_req_friendly_name: LOGGED_OUT_QUERY,
      server_timestamps: "true",
      variables: JSON.stringify({ media_id: mediaId }),
      doc_id: LOGGED_OUT_DOC_ID,
    });

    const response = await getBrowserClient().fetch("https://www.instagram.com/api/graphql", {
      method: "POST",
      headers: {
        "X-IG-App-ID": WEB_APP_ID,
        "X-ASBD-ID": "359341",
        "X-IG-WWW-Claim": "0",
        Origin: "https://www.instagram.com",
        Accept: "*/*",
        "X-FB-Friendly-Name": LOGGED_OUT_QUERY,
        "X-CSRFToken": session.csrf,
        "X-FB-LSD": session.lsd,
        "X-Requested-With": "XMLHttpRequest",
        Referer: `https://www.instagram.com/p/${shortcode}/`,
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: session.cookie,
      },
      body: body.toString(),
    });

    const text = await response.text();
    if (!text.trim().startsWith("{")) {
      cachedSession = null;
      return null;
    }

    const data = JSON.parse(text) as {
      data?: { xig_polaris_media?: { if_not_gated_logged_out?: InstagramRawItem | null } | null };
      message?: string;
    };

    if (data.message && /wait a few minutes|login/i.test(data.message)) {
      cachedSession = null;
      return null;
    }

    const item = data.data?.xig_polaris_media?.if_not_gated_logged_out;
    if (!item) return null;

    const withDisplay = item as InstagramRawItem & { display_uri?: string };
    if (!withDisplay.image_versions2?.candidates?.length && withDisplay.display_uri) {
      withDisplay.image_versions2 = { candidates: [{ url: withDisplay.display_uri }] };
    }

    const rawCarousel = item.carousel_media;
    let mediaItems = Array.isArray(rawCarousel) && rawCarousel.length > 0
      ? rawCarousel
          .map((subItem, idx) => parseInstagramApiItem(subItem, shortcode, idx))
          .filter((media): media is NonNullable<typeof media> => media !== null)
      : [];

    if (mediaItems.length === 0) {
      const single = parseInstagramApiItem(item, shortcode);
      if (single) mediaItems = [single];
    }

    if (mediaItems.length === 0) return null;

    const isCarousel = mediaItems.length > 1 || item.media_type === 8;
    const isReel = item.product_type === "clips" || sourceUrl.includes("/reel/");

    return {
      id: shortcode,
      shortcode,
      type: isCarousel ? "carousel" : mediaItems[0].type,
      isReel,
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
      timestamp: item.taken_at || Math.floor(Date.now() / 1000),
    };
  } catch {
    cachedSession = null;
    return null;
  }
}

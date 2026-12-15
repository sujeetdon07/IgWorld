import { isInstagramShareUrl, unwrapInstagramLoginUrl } from "../instagramLinks";
import { getBrowserClient } from "./browserClient";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const SHARE_CACHE_TTL_MS = 15 * 60 * 1000;
const SHARE_CACHE_MAX_ITEMS = 500;
const SHARE_FETCH_TIMEOUT_MS = 6000;

interface ShareCacheEntry {
  resolvedUrl: string;
  expiresAt: number;
}

const resolvedShareCache = new Map<string, ShareCacheEntry>();
const inFlightShareResolutions = new Map<string, Promise<string>>();

function getCachedShareUrl(rawUrl: string): string | null {
  const entry = resolvedShareCache.get(rawUrl);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    resolvedShareCache.delete(rawUrl);
    return null;
  }
  resolvedShareCache.delete(rawUrl);
  resolvedShareCache.set(rawUrl, entry);
  return entry.resolvedUrl;
}

function setCachedShareUrl(rawUrl: string, resolvedUrl: string): void {
  if (resolvedShareCache.has(rawUrl)) {
    resolvedShareCache.delete(rawUrl);
  } else if (resolvedShareCache.size >= SHARE_CACHE_MAX_ITEMS) {
    const oldest = resolvedShareCache.keys().next().value;
    if (oldest) resolvedShareCache.delete(oldest);
  }
  resolvedShareCache.set(rawUrl, {
    resolvedUrl,
    expiresAt: Date.now() + SHARE_CACHE_TTL_MS,
  });
}

function isAllowedRedirectHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "instagram.com" ||
    host === "instagr.am" ||
    host.endsWith(".instagram.com") ||
    host.endsWith(".instagr.am") ||
    host.endsWith(".cdninstagram.com") ||
    host.endsWith(".fbcdn.net")
  );
}

/**
 * App "Copy link" URLs such as /share/reel/TOKEN and /share/TOKEN are not
 * shortcodes. Instagram answers with a 302 to /reel/CODE/ or /p/CODE/.
 */
export async function resolveInstagramShareUrl(rawUrl: string): Promise<string> {
  if (!isInstagramShareUrl(rawUrl)) return rawUrl;

  const cached = getCachedShareUrl(rawUrl);
  if (cached) return cached;

  const existing = inFlightShareResolutions.get(rawUrl);
  if (existing) return existing;

  const resolutionPromise = performShareResolution(rawUrl).finally(() => {
    inFlightShareResolutions.delete(rawUrl);
  });
  inFlightShareResolutions.set(rawUrl, resolutionPromise);

  return resolutionPromise;
}

async function performShareResolution(rawUrl: string): Promise<string> {
  let current = rawUrl;
  for (let hop = 0; hop < 5; hop++) {
    if (!isInstagramShareUrl(current)) {
      const resolved = unwrapInstagramLoginUrl(current);
      if (!isAllowedRedirectHost(new URL(resolved).hostname)) break;
      setCachedShareUrl(rawUrl, resolved);
      return resolved;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SHARE_FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(current, {
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
          "Sec-Fetch-Mode": "navigate",
          "Sec-Fetch-Dest": "document",
          "Sec-Fetch-Site": "none",
          "Sec-Fetch-User": "?1",
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        void response.body?.cancel().catch(() => {});
        if (!location) break;
        const next = new URL(location, current);
        if (!isAllowedRedirectHost(next.hostname)) break;
        current = next.toString();
        continue;
      }

      if (response.ok) {
        const html = await response.text();
        const canonical = extractCanonicalUrl(html);
        if (canonical && canonical !== current && !isInstagramShareUrl(canonical)) {
          const next = new URL(canonical, current);
          if (isAllowedRedirectHost(next.hostname)) {
            const resolved = next.toString();
            setCachedShareUrl(rawUrl, resolved);
            return resolved;
          }
        }
      } else {
        void response.body?.cancel().catch(() => {});
      }
    } catch {
      break;
    } finally {
      clearTimeout(timeoutId);
    }

    break;
  }

  if (isInstagramShareUrl(current)) {
    try {
      const browserResponse = await getBrowserClient().fetch(current);
      if (browserResponse.url && !isInstagramShareUrl(browserResponse.url)) {
        const next = new URL(browserResponse.url);
        if (isAllowedRedirectHost(next.hostname)) {
          setCachedShareUrl(rawUrl, browserResponse.url);
          return browserResponse.url;
        }
      }
    } catch {
      // Leave the unresolved share URL for the parser to reject clearly.
    }
  }

  return current;
}

function extractCanonicalUrl(html: string): string | null {
  const headEnd = html.indexOf("</head>");
  const headHtml = headEnd !== -1 ? html.slice(0, headEnd + 7) : html;
  const patterns = [
    /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i,
    /<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:url["']/i,
  ];
  for (const pattern of patterns) {
    const match = headHtml.match(pattern);
    if (match?.[1]) return match[1].replace(/&amp;/g, "&");
  }
  return null;
}

import { isInstagramShareUrl } from "../instagramLinks";
import { getBrowserClient } from "./browserClient";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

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

  let current = rawUrl;
  for (let hop = 0; hop < 5; hop++) {
    if (!isInstagramShareUrl(current)) return current;

    try {
      const response = await fetch(current, {
        redirect: "manual",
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
        if (!location) break;
        const next = new URL(location, current);
        if (!isAllowedRedirectHost(next.hostname)) break;
        current = next.toString();
        continue;
      }

      if (response.ok) {
        const html = await response.text();
        const canonical = extractCanonicalUrl(html);
        if (canonical && canonical !== current && isInstagramShareUrl(canonical) === false) {
          const next = new URL(canonical, current);
          if (isAllowedRedirectHost(next.hostname)) return next.toString();
        }
      }
    } catch {
      break;
    }

    break;
  }

  if (isInstagramShareUrl(current)) {
    try {
      const browserResponse = await getBrowserClient().fetch(current);
      if (browserResponse.url && !isInstagramShareUrl(browserResponse.url)) {
        const next = new URL(browserResponse.url);
        if (isAllowedRedirectHost(next.hostname)) return browserResponse.url;
      }
    } catch {
      // Leave the unresolved share URL for the parser to reject clearly.
    }
  }

  return current;
}

function extractCanonicalUrl(html: string): string | null {
  const patterns = [
    /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i,
    /<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:url["']/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1].replace(/&amp;/g, "&");
  }
  return null;
}

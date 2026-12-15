/**
 * Pulls an Instagram URL out of pasted share text and unwraps login redirects.
 * Safe to import from client components (no Node APIs).
 */
export function normalizePastedInstagramInput(raw: string): string {
  if (!raw || typeof raw !== "string") return "";

  const trimmed = raw.trim().replace(/[\u200B-\u200D\uFEFF]/g, "");
  const found =
    trimmed.match(/https?:\/\/[^\s<>"']+/i) ||
    trimmed.match(/(?:www\.|m\.)?(?:instagram\.com|instagr\.am)\/[^\s<>"']+/i);
  const candidate = found ? found[0].replace(/[),.;]+$/, "") : trimmed;
  return unwrapInstagramLoginUrl(candidate);
}

/**
 * Instagram sometimes wraps the real post in l.instagram.com/?u=...
 */
export function unwrapInstagramLoginUrl(raw: string): string {
  try {
    const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    const host = url.hostname.toLowerCase();
    if ((host === "instagram.com" || host.endsWith(".instagram.com")) && /^\/accounts\/login\/?$/.test(url.pathname)) {
      const next = url.searchParams.get("next");
      if (next?.startsWith("/") && !next.startsWith("//")) {
        const target = new URL(next, "https://www.instagram.com");
        if (target.hostname === "www.instagram.com") return target.href;
      }
    }
    if (host === "l.instagram.com" || host === "lm.instagram.com") {
      const target = url.searchParams.get("u") || url.searchParams.get("url");
      if (target && /instagram\.com|instagr\.am/i.test(target)) {
        return target;
      }
    }
  } catch {
    // Keep the original text when it is not a URL (username, @handle).
  }
  return raw;
}

export function isInstagramShareUrl(rawUrl: string): boolean {
  try {
    const url = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host !== "instagram.com" && host !== "instagr.am" && !host.endsWith(".instagram.com")) {
      return false;
    }
    const path = url.pathname.toLowerCase();
    return path === "/share" || path.startsWith("/share/");
  } catch {
    return /instagram\.com\/share(?:\/|\?|$)/i.test(rawUrl);
  }
}

import dns from "dns";

// Authorized domains for public Instagram media and trusted test assets
export const ALLOWED_INSTAGRAM_HOSTS = new Set([
  "instagram.com",
  "www.instagram.com",
  "m.instagram.com",
  "instagr.am",
  "scontent.cdninstagram.com",
]);

export const ALLOWED_CDN_HOSTS = [
  ".cdninstagram.com",
  ".fbcdn.net",
  ".instagram.com",
  "images.unsplash.com",
  "commondatastorage.googleapis.com",
];

/**
 * Checks if an IP string is an IPv4-mapped IPv6 address and normalizes it
 */
function normalizeIp(ip: string): string {
  let cleaned = ip.trim().toLowerCase();
  if (cleaned.startsWith("::ffff:")) {
    cleaned = cleaned.substring(7);
  }
  return cleaned;
}

/**
 * Parses integer/hex/octal notation into canonical dotted IPv4
 */
function parseAlternateIpNotation(host: string): string | null {
  // Pure integer notation: 2130706433 -> 127.0.0.1
  if (/^\d+$/.test(host)) {
    try {
      const num = BigInt(host);
      if (num >= BigInt(0) && num <= BigInt(0xffffffff)) {
        const p1 = Number((num >> BigInt(24)) & BigInt(0xff));
        const p2 = Number((num >> BigInt(16)) & BigInt(0xff));
        const p3 = Number((num >> BigInt(8)) & BigInt(0xff));
        const p4 = Number(num & BigInt(0xff));
        return `${p1}.${p2}.${p3}.${p4}`;
      }
    } catch {
      return null;
    }
  }

  // Hexadecimal notation: 0x7f000001
  if (/^0x[0-9a-f]+$/i.test(host)) {
    try {
      const num = BigInt(host);
      if (num >= BigInt(0) && num <= BigInt(0xffffffff)) {
        const p1 = Number((num >> BigInt(24)) & BigInt(0xff));
        const p2 = Number((num >> BigInt(16)) & BigInt(0xff));
        const p3 = Number((num >> BigInt(8)) & BigInt(0xff));
        const p4 = Number(num & BigInt(0xff));
        return `${p1}.${p2}.${p3}.${p4}`;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Checks if an IP address falls within private, loopback, link-local, or cloud metadata ranges
 */
export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = normalizeIp(rawIp);

  // Direct keyword checks
  if (ip === "localhost" || ip === "0.0.0.0" || ip === "::" || ip === "::1") {
    return true;
  }

  // IPv6 unique local, link-local, and loopback
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80")) {
    return true;
  }

  const parts = ip.split(".");
  if (parts.length === 4) {
    const b0 = parseInt(parts[0], 10);
    const b1 = parseInt(parts[1], 10);
    const b2 = parseInt(parts[2], 10);
    const b3 = parseInt(parts[3], 10);

    if (isNaN(b0) || isNaN(b1) || isNaN(b2) || isNaN(b3)) return true;

    // Loopback 127.0.0.0/8
    if (b0 === 127) return true;

    // RFC 1918 Private: 10.0.0.0/8
    if (b0 === 10) return true;

    // RFC 1918 Private: 172.16.0.0/12 (172.16.0.0 to 172.31.255.255)
    if (b0 === 172 && b1 >= 16 && b1 <= 31) return true;

    // RFC 1918 Private: 192.168.0.0/16
    if (b0 === 192 && b1 === 168) return true;

    // Link-Local & Cloud Metadata: 169.254.0.0/16 (AWS, Azure, GCP metadata 169.254.169.254)
    if (b0 === 169 && b1 === 254) return true;

    // Carrier-Grade NAT RFC 6598: 100.64.0.0/10 (100.64.0.0 - 100.127.255.255)
    if (b0 === 100 && b1 >= 64 && b1 <= 127) return true;

    // Broadcast & Reserved
    if (b0 === 0 || b0 >= 224) return true; // Class D Multicast (224-239) & Class E Reserved (240-255)

    // Benchmark & Documentation: 198.18.0.0/15, 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24
    if (b0 === 198 && (b1 === 18 || b1 === 19 || b1 === 51)) return true;
    if (b0 === 192 && b1 === 0 && b2 === 2) return true;
    if (b0 === 203 && b1 === 0 && b2 === 113) return true;
  }

  return false;
}

export interface SsrfValidationResult {
  isValid: boolean;
  sanitizedUrl?: string;
  error?: string;
}

const DNS_CACHE_TTL_MS = 60_000;
const DNS_CACHE_MAX_ITEMS = 500;

interface DnsCheckOutcome {
  safe: boolean;
  error?: string;
  timedOut?: boolean;
}

interface DnsCacheEntry extends DnsCheckOutcome {
  expiresAt: number;
}

const dnsValidationCache = new Map<string, DnsCacheEntry>();
const inFlightDnsChecks = new Map<string, Promise<DnsCheckOutcome>>();

async function verifyHostDnsPublic(hostname: string, timeoutMs?: number): Promise<DnsCheckOutcome> {
  const cached = dnsValidationCache.get(hostname);
  if (cached) {
    if (Date.now() <= cached.expiresAt) {
      return { safe: cached.safe, error: cached.error };
    }
    dnsValidationCache.delete(hostname);
  }

  const existing = inFlightDnsChecks.get(hostname);
  if (existing) return existing;

  const checkPromise = (async (): Promise<DnsCheckOutcome> => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const lookupPromise = dns.promises.lookup(hostname, { all: true });
      const addresses = timeoutMs
        ? await Promise.race([
            lookupPromise,
            new Promise<never>((_, reject) => {
              timeoutId = setTimeout(() => reject(new Error("DNS_TIMEOUT")), timeoutMs);
            }),
          ])
        : await lookupPromise;

      for (const record of addresses) {
        if (isPrivateOrReservedIp(record.address)) {
          const outcome: DnsCheckOutcome = {
            safe: false,
            error: `Forbidden destination address: ${hostname} resolved to an internal IP (${record.address}).`,
          };
          if (dnsValidationCache.size >= DNS_CACHE_MAX_ITEMS) {
            const oldest = dnsValidationCache.keys().next().value;
            if (oldest) dnsValidationCache.delete(oldest);
          }
          dnsValidationCache.set(hostname, {
            ...outcome,
            expiresAt: Date.now() + DNS_CACHE_TTL_MS,
          });
          return outcome;
        }
      }

      const outcome: DnsCheckOutcome = { safe: true };
      if (dnsValidationCache.size >= DNS_CACHE_MAX_ITEMS) {
        const oldest = dnsValidationCache.keys().next().value;
        if (oldest) dnsValidationCache.delete(oldest);
      }
      dnsValidationCache.set(hostname, {
        ...outcome,
        expiresAt: Date.now() + DNS_CACHE_TTL_MS,
      });
      return outcome;
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "DNS_TIMEOUT") {
        return { safe: false, timedOut: true, error: "DNS_TIMEOUT" };
      }
      const message = err instanceof Error ? err.message : "Unknown error";
      return { safe: false, error: message };
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    }
  })().finally(() => {
    inFlightDnsChecks.delete(hostname);
  });

  inFlightDnsChecks.set(hostname, checkPromise);
  return checkPromise;
}

/**
 * Validates URLs submitted for Instagram media extraction
 */
export async function validateSafeInstagramUrl(rawUrl: string): Promise<SsrfValidationResult> {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { isValid: false, error: "Empty or invalid URL." };
  }

  let trimmed = rawUrl.trim();
  if (trimmed.length > 2048) {
    return { isValid: false, error: "URL length exceeds maximum limit." };
  }

  // Support direct username, @username, and protocol-less instagram links (including dotted usernames like @cristiano.ronaldo)
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    const bareHandleMatch = trimmed.match(/^@([a-zA-Z0-9_.-]{1,30})$/);
    const directUserMatch = trimmed.match(/^([a-zA-Z0-9_.-]{1,30})$/);
    const looksLikeExternalHost =
      /^\d+(?:\.\d+)+$/.test(trimmed) ||
      trimmed.startsWith(".") ||
      trimmed.endsWith(".") ||
      trimmed.includes("..") ||
      /\.(?:com|net|org|io|co|uk|in|us|de|fr|jp|ru|cn|app|dev|ai|xyz|info|biz|me|tv|gg|ly|gl|to|cc|sh|local|internal|arpa|lan|onion)$/i.test(
        trimmed
      );

    if (bareHandleMatch && !trimmed.includes("/")) {
      trimmed = `https://www.instagram.com/${bareHandleMatch[1]}/`;
    } else if (directUserMatch && !trimmed.includes("/") && !looksLikeExternalHost) {
      trimmed = `https://www.instagram.com/${directUserMatch[1]}/`;
    } else if (/^(?:www\.|m\.)?(?:instagram\.com|instagr\.am)(?:\/|$)/i.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, error: "Malformed URL syntax." };
  }

  // Reject unsupported protocols
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { isValid: false, error: `Disallowed protocol "${parsed.protocol}". Only HTTP/HTTPS is permitted.` };
  }

  // Reject custom non-standard ports
  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    return { isValid: false, error: "Custom network ports are strictly prohibited." };
  }

  const hostname = parsed.hostname.toLowerCase();

  // Block Cloud metadata hostnames
  if (hostname.includes("metadata.google") || hostname.includes("169.254")) {
    return { isValid: false, error: "Access to metadata service is blocked." };
  }

  // Check alternative IP notations (decimal, hex)
  const altIp = parseAlternateIpNotation(hostname);
  if (altIp && isPrivateOrReservedIp(altIp)) {
    return { isValid: false, error: "Direct private IP addresses are prohibited." };
  }

  // Check if hostname is direct IP
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.includes(":")) {
    if (isPrivateOrReservedIp(hostname)) {
      return { isValid: false, error: "Direct private IP addresses are prohibited." };
    }
  }

  // Enforce authorized Instagram domains
  const isAllowedHost =
    ALLOWED_INSTAGRAM_HOSTS.has(hostname) ||
    hostname.endsWith(".instagram.com") ||
    hostname.endsWith(".cdninstagram.com") ||
    hostname.endsWith(".fbcdn.net");

  if (!isAllowedHost) {
    return {
      isValid: false,
      error: "Only official Instagram URLs (instagram.com, instagr.am) are permitted.",
    };
  }

  // Comprehensive DNS Resolution check (resolves ALL A and AAAA records, cached 60s)
  const dnsResult = await verifyHostDnsPublic(hostname);
  if (!dnsResult.safe) {
    return {
      isValid: false,
      error: dnsResult.error?.startsWith("Forbidden destination address")
        ? dnsResult.error
        : `DNS lookup failed for ${hostname}: ${dnsResult.error || "Unknown error"}`,
    };
  }

  // Strip tracking and telemetry parameters
  const cleanParams = new URLSearchParams();
  for (const [key, value] of parsed.searchParams.entries()) {
    if (!key.startsWith("utm_") && key !== "igsh" && key !== "fbclid") {
      cleanParams.append(key, value);
    }
  }
  parsed.search = cleanParams.toString();

  return {
    isValid: true,
    sanitizedUrl: parsed.toString(),
  };
}

/**
 * Validates streaming proxy target URLs against authorized CDN endpoints
 */
export async function validateSafeCdnUrl(rawUrl: string): Promise<SsrfValidationResult> {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { isValid: false, error: "Missing stream target URL." };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { isValid: false, error: "Malformed stream target URL." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { isValid: false, error: "Disallowed protocol for media stream." };
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    return { isValid: false, error: "Custom network ports not permitted for media streams." };
  }

  const hostname = parsed.hostname.toLowerCase();

  const isAllowed =
    ALLOWED_CDN_HOSTS.some((suffix) => hostname === suffix.replace(/^\./, "") || hostname.endsWith(suffix));

  if (!isAllowed) {
    return { isValid: false, error: "Forbidden stream source host." };
  }

  // DNS validation for CDN target with timeout guard (cached 60s)
  const dnsResult = await verifyHostDnsPublic(hostname, 2500);
  if (!dnsResult.safe) {
    if (dnsResult.timedOut) {
      // CDN host matched approved list; allow fallback if DNS times out on slow resolver
      return {
        isValid: true,
        sanitizedUrl: parsed.toString(),
      };
    }
    if (dnsResult.error?.startsWith("Forbidden destination address")) {
      return { isValid: false, error: "CDN host resolved to an internal IP." };
    }
    return { isValid: false, error: "DNS resolution failed for CDN target." };
  }

  return {
    isValid: true,
    sanitizedUrl: parsed.toString(),
  };
}

/**
 * Safe fetch wrapper that enforces manual redirect inspection,
 * preventing SSRF via 301/302/307 redirects to internal IP addresses.
 */
export async function safeFetchWithRedirects(
  initialUrl: string,
  options: RequestInit = {},
  maxRedirects = 3,
  skipInitialValidation = false
): Promise<Response> {
  let currentUrl = initialUrl;
  let redirectsRemaining = maxRedirects;
  let isFirstHop = true;

  while (redirectsRemaining >= 0) {
    // Validate target URL before every hop (optionally skip hop 0 if caller just validated)
    if (!(isFirstHop && skipInitialValidation)) {
      const check = await validateSafeCdnUrl(currentUrl);
      if (!check.isValid || !check.sanitizedUrl) {
        throw new Error(`SSRF Blocked on redirect target: ${check.error || "Disallowed URL"}`);
      }
    }
    isFirstHop = false;

    const response = await fetch(currentUrl, {
      ...options,
      redirect: "manual", // Do NOT follow redirects automatically!
    });

    // If redirect status code
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        return response;
      }

      void response.body?.cancel().catch(() => {});

      // Resolve relative redirects against current URL
      const nextUrl = new URL(location, currentUrl).toString();
      currentUrl = nextUrl;
      redirectsRemaining -= 1;
      continue;
    }

    return response;
  }

  throw new Error("Too many redirects exceeded maximum limit.");
}

import { Impit } from "impit";

let client: Impit | null = null;

/**
 * Chrome-like HTTP client. Instagram's logged-out media API rejects the
 * default Node fetch TLS fingerprint and returns an empty HTML shell.
 */
export function getBrowserClient(): Impit {
  if (!client) {
    client = new Impit({
      browser: "chrome",
      timeout: 12000,
      followRedirects: true,
    });
  }
  return client;
}

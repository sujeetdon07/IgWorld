// Run after next build to check the HTML sent to search crawlers.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = ".next/server/app";
const read = (file) => readFileSync(`${dir}/${file}`, "utf8");
const urls = Array.from(read("sitemap.xml.body").matchAll(/<loc>(.*?)<\/loc>/g), m => new URL(m[1]));
assert.ok(urls.length, "Empty sitemap");
const origin = urls[0].origin;
assert.ok(read("robots.txt.body").includes(`Sitemap: ${origin}/sitemap.xml`));
const pages = readdirSync(dir).filter(file => file.endsWith(".html") && !file.startsWith("_"));
assert.equal(urls.length, pages.length, "Sitemap and static page counts differ");
const titles = new Set();
const descriptions = new Set();
for (const url of urls) {
  const html = read((url.pathname.slice(1) || "index") + ".html");
  const head = html.split("</head>")[0];
  assert.equal(url.origin, origin);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, url.href);
  assert.doesNotMatch(head, /name="(?:robots|googlebot)" content="[^"]*noindex/);
  const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).href, url.href);
  assert.ok(head.includes(`property="og:image" content="${origin}/social-preview.png"`), url.href);
  const title = head.match(/<title>(.+?)<\/title>/)?.[1];
  const description = head.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), url.href);
  assert.ok(description && !descriptions.has(description), url.href);
  titles.add(title);
  descriptions.add(description);
  const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs), m => JSON.parse(m[1]));
  assert.ok(schemas.some(schema => schema["@type"] === "WebSite"), url.href);
}
console.log(`Checked ${urls.length} pages on ${origin}`);

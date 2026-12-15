// Offline regression checks. Transpile the existing server modules in memory.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const load = createRequire(import.meta.url);
load.extensions[".ts"] = (module, file) => {
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  module._compile(outputText, file);
};
const api = load("../src/lib/extractor/directApi.ts");
const provider = load("../src/lib/extractor/publicProvider.ts");
delete process.env.HIKERAPI_ACCESS_KEY;
delete process.env.INSTAGRAM_SESSION_ID;
const safety = load("../src/lib/security/ssrf.ts");
const { extractInstagramMedia } = load("../src/lib/extractor/index.ts");
const { parseInstagramUrl } = load("../src/lib/security/sanitize.ts");
const { normalizePastedInstagramInput } = load("../src/lib/instagramLinks.ts");
const base = "https://www.instagram.com";
const photo = "https://scontent.cdninstagram.com/example.jpg";
const video = "https://scontent.cdninstagram.com/example.mp4";
const id = "3810123456789012345";
const imageItem = { id: id + "_42", display_url: photo };
const videoItem = { pk: "88", video_url: video, display_uri: photo };

test("profile identity and large numeric IDs survive parsing", () => {
  const html = '<meta property="og:image" content="' + photo + '"><script>{"user_id":"6","page":"profilePage_42"}</script>';
  assert.equal(api.parseUserFromProfileHtml(html, "sample").id, "42");
  const structured = '{"xig_user_by_username": {"username":"sample","pk":' + id + ',"hd_profile_pic_versions":[{"url":"' + photo + '"}]}}';
  assert.equal(api.parseUserFromProfileHtml(structured, "sample").pk, id);
  assert.equal(api.parseUserFromProfileHtml(structured, "other"), null);
});

test("profile, Story, Highlight, Reel, feed and IGTV links stay distinct", () => {
  for (const [path, type] of Object.entries({
    "/a.b/": "profile", "/stories/a.b/": "story", "/stories/highlights/42/": "highlights",
    "/reel/ABC/": "reels", "/sample/reel/ABC/": "reels", "/p/ABC/": "post", "/tv/ABC/": "igtv",
  })) assert.equal(parseInstagramUrl(base + path).type, type);
  const wrapped = base + "/accounts/login/?next=" + encodeURIComponent("/stories/sample/" + id + "_42/");
  assert.equal(parseInstagramUrl(normalizePastedInstagramInput(wrapped)).storyId, id);
  assert.equal(parseInstagramUrl(base + "/stories/sample/?story_media_id=" + id).storyId, id);
});

test("single photos, MP4s and mixed carousels keep their media type", () => {
  const build = api.buildExtractedMediaFromRawItem;
  assert.equal(build(imageItem, "abc", base + "/p/abc/").media[0].directUrl, photo);
  assert.equal(build(videoItem, "abc", base + "/reel/abc/").media[0].directUrl, video);
  assert.equal(build(imageItem, "abc", base + "/reel/abc/"), null);
  assert.deepEqual(build({ carousel_media: [imageItem, videoItem] }, "abc", base + "/p/abc/").media.map(m => m.extension), ["jpg", "mp4"]);
});

function mockAccount(t, user = {}) {
  t.mock.method(safety, "validateSafeInstagramUrl", async url => ({
    isValid: true, sanitizedUrl: url.startsWith("@") ? base + "/" + url.slice(1) + "/" : url,
  }));
  t.mock.method(api, "fetchUserInfo", async () => null);
  t.mock.method(api, "fetchUserInfoAnonymous", async username => ({ username, pk: "42", ...user }));
  t.mock.method(api, "fetchUserStoryFeedAnonymous", async () => null);
}

test("Story tab accepts a handle and specific links require an exact match", async t => {
  mockAccount(t);
  t.mock.method(api, "fetchReelsMediaAnonymous", async () => ({ 42: { items: [videoItem, imageItem] } }));
  const all = await extractInstagramMedia("@sample", "story");
  assert.equal(all.data.type, "story");
  assert.equal(all.data.media.length, 2);
  const one = await extractInstagramMedia(base + "/stories/sample/" + id);
  assert.equal(one.data.media.length, 1);
  assert.equal(one.data.media[0].directUrl, photo);
  const partial = await extractInstagramMedia(base + "/stories/sample/3810");
  assert.equal(partial.error.code, "STORY_NOT_FOUND");
  const other = await extractInstagramMedia(base + "/stories/other/" + id);
  assert.equal(other.data.author.username, "other");
});

test("a missing tray falls back to the Story feed", async t => {
  mockAccount(t);
  t.mock.method(api, "fetchReelsMediaAnonymous", async () => null);
  api.fetchUserStoryFeedAnonymous.mock.mockImplementation(async () => [videoItem]);
  const result = await extractInstagramMedia(base + "/stories/backup/88/");
  assert.equal(result.data.media[0].directUrl, video);
});

test("unavailable large profile image falls back to working JPEG", async t => {
  mockAccount(t, { profile_pic_url: photo, profile_pic_url_hd: photo + "?expired" });
  const attempts = [];
  t.mock.method(safety, "safeFetchWithRedirects", async url => {
    attempts.push(url);
    return url === photo ? new Response("x", { headers: { "content-type": "image/jpeg" } }) : new Response("", { status: 403 });
  });
  const result = await extractInstagramMedia("@sample", "profile");
  assert.deepEqual(attempts, [photo + "?expired", photo]);
  assert.equal(result.data.media[0].directUrl, photo);
});

test("private profiles and Stories do not yield media", async t => {
  mockAccount(t, { is_private: true, profile_pic_url: photo });
  assert.equal((await extractInstagramMedia("@hidden", "profile")).success, false);
  assert.equal((await extractInstagramMedia("@hidden", "story")).error.code, "CONTENT_PRIVATE");
});

test("share redirects preserve the exact Story and offer the original when no file is public", async t => {
  mockAccount(t, { profile_pic_url: photo });
  const path = "/stories/creator/" + id;
  t.mock.method(globalThis, "fetch", async () => new Response(null, {
    status: 302, headers: { location: base + path + "?utm_source=share" },
  }));
  t.mock.method(api, "fetchReelsMediaAnonymous", async () => null);
  const result = await extractInstagramMedia(base + "/share/EXAMPLE", "reels");
  assert.equal(result.error.code, "CONTENT_UNAVAILABLE");
  assert.equal(result.storyUrl, base + path + "/");
  assert.equal(result.data, undefined);
});

test("a login redirect is unwrapped without caching the account page", async t => {
  mockAccount(t);
  t.mock.method(globalThis, "fetch", async () => new Response(null, {
    status: 302, headers: { location: "/accounts/login/?next=%2Fstories%2Fcreator%2F88%2F" },
  }));
  t.mock.method(api, "fetchReelsMediaAnonymous", async () => ({ 42: { items: [videoItem] } }));
  const result = await extractInstagramMedia(base + "/share/EXAMPLE2");
  assert.equal(result.data.type, "story");
  assert.equal(result.data.media[0].directUrl, video);
});

test("optional Story lookup filters private, unrelated, expired, missing and unsafe files", async t => {
  mockAccount(t);
  t.mock.method(api, "fetchReelsMediaAnonymous", async () => null);
  const story = {
    user: { username: "public_artist", is_private: false },
    pk: id, taken_at: new Date().toISOString(), media_type: 2, video_url: video, thumbnail_url: photo,
  };
  const request = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.search, "?username=public_artist");
    assert.equal(options.headers["x-access-key"], "test-only");
    return Response.json([
      { ...story, user: { ...story.user, is_private: true } },
      { ...story, user: { ...story.user, username: "other" } },
      { ...story, taken_at: "2020-01-01T10:00:00Z" },
      { ...story, video_url: undefined },
      { ...story, video_url: "https://elsewhere.example/video.mp4" },
      story, { ...story, pk: "91", media_type: 1, video_url: undefined },
    ]);
  });
  assert.deepEqual(await provider.providerStories("public_artist"), []);
  assert.equal(request.mock.callCount(), 0);
  process.env.HIKERAPI_ACCESS_KEY = "test-only";
  t.after(() => { delete process.env.HIKERAPI_ACCESS_KEY; });
  const result = await extractInstagramMedia("@public_artist", "story");
  assert.deepEqual(result.data.media.map(m => m.directUrl), [video, photo]);
  const single = await extractInstagramMedia(base + "/stories/public_artist/" + id);
  assert.equal(single.data.media.length, 1);
  assert.equal(single.data.media[0].directUrl, video);
});

test("optional profile lookup can upgrade a thumbnail", async t => {
  mockAccount(t, { profile_pic_url: photo + "?stp=s150x150" });
  process.env.HIKERAPI_ACCESS_KEY = "test-only";
  t.after(() => { delete process.env.HIKERAPI_ACCESS_KEY; });
  const hd = photo + "?stp=s1080x1080";
  t.mock.method(globalThis, "fetch", async () => Response.json({
    username: "portrait", is_private: false, profile_pic_url_hd: hd,
  }));
  t.mock.method(safety, "safeFetchWithRedirects", async () =>
    new Response("x", { headers: { "content-type": "image/jpeg" } }));
  const result = await extractInstagramMedia("@portrait", "profile");
  assert.equal(result.data.media[0].directUrl, hd);
});

test("ZIP export preserves media bytes and ignores messages, metadata and other files", async () => {
  const { ZipWriter, BlobWriter, BlobReader } = await import("@zip.js/zip.js");
  const { openExport, readMedia } = load("../src/lib/archive.ts");
  const zip = new ZipWriter(new BlobWriter(), { useWebWorkers: false });
  const original = readFileSync(new URL("../public/logo.png", import.meta.url));
  const paths = [
    "media/stories/202611/clip.mp4", "media/profile_photos/portrait.png",
    "media/archived_posts/photo.jpg", "media/reels/video.mp4",
    "messages/inbox/stories/secret.jpg", "media/stories/metadata.json", "media/posts/run.html",
  ];
  for (const path of paths) await zip.add(path, new BlobReader(new Blob([original])));
  const archive = await openExport(await zip.close());
  assert.deepEqual(archive.items.map(item => item.group), ["Stories", "Profile pictures", "Archived posts", "Posts and Reels"]);
  const blob = await readMedia(archive.items[1]);
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), original);
  await archive.close();
  await assert.rejects(openExport(new Blob(["not a zip"])));
});

# IgWorld — Project Memory & Technical Architecture Guide

This document serves as the single source of truth for the **IgWorld** (`igworld`) repository. It outlines the current system architecture, extraction engine, security protocols, API contracts, component tree, SEO/GEO setup, and operational workflows for developers and AI agents working on this codebase.

---

## 1. Project Overview

- **Project Name**: IgWorld (`igworld`)
- **Type**: Instagram Media Downloader Web Application & REST API (plus VidoVista - Video Player App companion integration)
- **Primary Objective**: Fast, high-definition media extraction and streaming downloads for public Instagram Reels, Videos, Photos, Carousels, Stories, Highlights, IGTV, Profile Pictures, and `/share/` links without requiring user login.
- **Core Technology Stack**:
  - **Framework**: [Next.js 16.3.5](https://nextjs.org/) (App Router, Turbopack, React Server Components + Client Islands)
  - **Core Library**: [React 19.2.8](https://react.dev/)
  - **Language**: [TypeScript 5](https://www.typescriptlang.org/) (Strict Mode)
  - **HTTP / TLS Client**: [`impit`](https://github.com/apify/impit) (`^0.14.9`) Chrome-TLS browser emulation (`src/lib/extractor/browserClient.ts`)
  - **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with CSS custom properties (light/dark mode)
  - **Icons**: [Lucide React](https://lucide.dev/) (`^1.45.0`)
  - **Runtime**: Node.js on API routes (`dns` lookup, `Buffer`, and binary stream forwarding)

---

## 2. Directory & File Structure

```text
igworld/
├── .env.example                                  # Environment template with production & local defaults
├── .env.local                                    # Local environment overrides (git-ignored)
├── AGENTS.md                                     # Next.js 16 agent guidelines and rules
├── CLAUDE.md                                     # Cross-agent pointer to AGENTS.md
├── memory.md                                     # (This file) Technical memory & architecture reference
├── next.config.ts                                # Next.js config (`inlineCss`, image remote patterns, headers)
├── package.json                                  # Scripts & dependencies
├── postcss.config.mjs                            # PostCSS configuration for Tailwind v4
├── README.md                                     # Project overview, setup, and API guide
├── tsconfig.json                                 # TypeScript configuration with `@/*` path alias
├── public/                                       # Static assets, PWA manifest, promotional banner, ads.txt
│   ├── ads.txt
│   ├── favicon.ico
│   ├── logo.png / logo.webp / logo-original.png
│   ├── manifest.json
│   ├── vidovista-promo.svg
│   └── icons/ (icon.svg, icon-192.png, icon-512.png)
└── src/
    ├── app/                                      # Next.js App Router
    │   ├── layout.tsx                            # Root layout (Navbar, Footer, Schema, VidoVista promo, Theme)
    │   ├── page.tsx                              # Universal Instagram downloader home page
    │   ├── globals.css                           # Tailwind v4 styles, theme variables, button gradients
    │   ├── llms.txt/route.ts                     # GEO AI summary index (/llms.txt)
    │   ├── robots.ts                             # Dynamic robots.txt generation
    │   ├── sitemap.ts                            # Dynamic XML sitemap generator
    │   ├── contact/page.tsx                      # Contact & support page
    │   ├── copyright/page.tsx                    # Copyright information
    │   ├── dmca/page.tsx                         # DMCA takedown notice & procedure
    │   ├── privacy-policy/page.tsx               # Privacy policy
    │   ├── terms-of-service/page.tsx             # Terms of service
    │   ├── how-to-download-instagram/page.tsx
    │   ├── instagram-downloader-without-login/page.tsx
    │   ├── save-instagram-reels-to-android-gallery/page.tsx
    │   ├── save-instagram-reels-to-iphone-camera-roll/page.tsx
    │   ├── instagram-carousel-downloader/page.tsx
    │   ├── instagram-highlights-downloader/page.tsx
    │   ├── instagram-igtv-downloader/page.tsx
    │   ├── instagram-post-downloader/page.tsx
    │   ├── instagram-profile-picture-downloader/page.tsx
    │   ├── instagram-reels-downloader/page.tsx
    │   ├── instagram-share-link-downloader/page.tsx
    │   ├── instagram-story-downloader/page.tsx
    │   ├── instagram-video-downloader/page.tsx
    │   └── api/
    │       └── v1/
    │           ├── download/route.ts             # POST endpoint for media resolution
    │           ├── stream/route.ts               # Streaming proxy with Range/attachment support
    │           └── health/route.ts               # API health & session status check endpoint
    ├── components/
    │   ├── downloader/
    │   │   ├── DownloaderForm.tsx                # Input parser (URLs, /share/, dotted @handles), submit form
    │   │   ├── ResultCard.tsx                    # Media preview, aspect/circle view, direct Save/Open links
    │   │   ├── CarouselSlider.tsx                # Multi-item carousel viewer for albums
    │   │   └── ToolTabs.tsx                      # Navigation tabs across tool types
    │   ├── layout/
    │   │   ├── Navbar.tsx                        # Header navigation with tool dropdown & mobile drawer
    │   │   ├── Footer.tsx                        # SEO/guide links, VidoVista promo, legal links
    │   │   ├── ThemeToggle.tsx                   # Light/dark theme switcher
    │   │   ├── VidoVistaPromoBar.tsx             # Header announcement bar for VidoVista app
    │   │   └── VidoVistaPromoModal.tsx           # Per-visit promotional popup with dismiss (`×`) action
    │   ├── monetization/
    │   │   └── AdSlot.tsx                        # Non-intrusive responsive ad unit wrapper
    │   ├── seo/
    │   │   ├── Breadcrumbs.tsx                   # Semantic breadcrumb navigation
    │   │   ├── FaqAccordion.tsx                  # Zero-JS native `<details>`/`<summary>` FAQ list
    │   │   └── StructuredData.tsx                # JSON-LD Schema.org injector
    │   ├── tool/
    │   │   └── ToolPageTemplate.tsx              # Reusable landing page template for tool routes
    │   └── ui/                                   # Shared primitives (badge, button, card, input, skeleton, InstagramIcon)
    └── lib/
        ├── constants.ts                          # Tool definitions, VidoVista config, FAQs, guides, SEO strings
        ├── instagramLinks.ts                     # Share-text URL extraction, login redirect unwrapping
        ├── seo.ts                                # Metadata builders, canonicals, structured schema helpers
        ├── cache/
        │   └── memoryCache.ts                    # In-memory TTL cache (10 min default)
        ├── extractor/
        │   ├── index.ts                          # Master extraction orchestrator & in-flight dedupe
        │   ├── browserClient.ts                  # Impit Chrome-TLS client singleton
        │   ├── directApi.ts                      # Authenticated Web GraphQL (Post, Profile, Stories) & fallbacks
        │   ├── publicGraphql.ts                  # Logged-out Web GraphQL post/Reel extractor
        │   ├── embed.ts                          # Public /embed/ & /embed/captioned/ parser
        │   ├── opengraph.ts                      # OpenGraph meta crawler fallback
        │   ├── profile.ts                        # Profile picture extraction (1080×1080 HD + fast anon SSR)
        │   ├── stories.ts                        # Stories tray & numeric story ID extractor
        │   ├── highlights.ts                     # Highlights & `/s/` base64 share-token decoder
        │   ├── shareResolve.ts                   # `/share/` and `l.instagram.com` redirect resolver
        │   ├── errors.ts                         # Normalized extraction error builders
        │   └── htmlDecoder.ts                    # HTML entity & OpenGraph title/description parser
        ├── security/
        │   ├── ssrf.ts                           # SSRF protection, DNS cache (60s TTL), private-IP blocking
        │   ├── ratelimit.ts                      # In-memory sliding-window IP rate limiter
        │   ├── cors.ts                           # Configurable dynamic CORS headers
        │   └── sanitize.ts                       # URL/username regex parser & tracking param cleanup
        └── types/
            └── api.ts                            # TypeScript interfaces for API requests, responses, media items
```

---

## 3. Supported Tools & Guides

Configured in `src/lib/constants.ts`:

| Tool ID | Slug | Display Name | Content Type |
| :--- | :--- | :--- | :--- |
| `reels` | `/instagram-reels-downloader` | Reels Downloader | Full HD MP4 videos with audio |
| `video` | `/instagram-video-downloader` | Video Downloader | Feed videos and multi-format video posts |
| `post` | `/instagram-post-downloader` | Photo & Post Downloader | Single photo/image posts in highest resolution |
| `carousel` | `/instagram-carousel-downloader` | Carousel Downloader | Multi-slide albums (mixed photos and videos) |
| `story` | `/instagram-story-downloader` | Story Downloader | Active 24-hour stories from public profiles |
| `highlights` | `/instagram-highlights-downloader` | Highlights Downloader | Saved public highlights and `/s/` short links |
| `profile` | `/instagram-profile-picture-downloader` | Profile Picture Downloader | Profile avatars (up to `1080×1080` original HD with active session) |
| `igtv` | `/instagram-igtv-downloader` | IGTV Downloader | Long-form videos originally published to IGTV |
| *(Dedicated route)* | `/instagram-share-link-downloader` | Share Link Downloader | Resolves `instagram.com/share/...` mobile share URLs |

Guide & AI discovery routes:
- `/how-to-download-instagram`, `/instagram-downloader-without-login`, `/save-instagram-reels-to-iphone-camera-roll`, `/save-instagram-reels-to-android-gallery`, `/llms.txt`.

---

## 4. Media Extraction Pipeline (`src/lib/extractor`)

The extraction orchestrator in `src/lib/extractor/index.ts` normalizes pasted share text (`normalizePastedInstagramInput`), validates hosts/IPs (`validateSafeInstagramUrl`), resolves `/share/` redirects (`resolveInstagramShareUrl`), deduplicates concurrent identical requests (`inFlightExtractions`), and checks `mediaCache`:

```mermaid
flowchart TD
    A[Client Submits Input] --> B[Normalize Share Text & SSRF Check]
    B -- Blocked --> B1[Return 400 SSRF_DETECTED]
    B -- Allowed --> C[Resolve /share/ Redirects & Parse URL]
    C -- Unrecognized --> C1[Return 400 INVALID_URL]
    C -- Valid --> D{In-Memory Cache Hit?}
    D -- Hit --> Z[Return Cached Data]
    D -- Miss --> E{Route by Media Type}

    E -- Profile --> F[Profile Extractor: Auth GraphQL + Chrome-TLS SSR]
    E -- Story --> G[Stories Extractor: PolarisStoriesV3 GraphQL + Fallbacks]
    E -- Highlights --> H[Highlights Extractor]
    E -- Reel / Post / Carousel / IGTV --> I[Standard Cascade]

    subgraph Standard Cascade
        I --> J[Strategy 1: Authenticated PolarisPostRootQuery + Legacy Session API]
        J -- Miss/Null --> K[Strategy 2: Logged-Out PolarisLoggedOutDesktopWWWPostRootContentQuery]
        K -- Miss/Null --> L[Strategy 3: Embed & Captioned Embed Parser]
        L -- Miss/Null --> M[Strategy 4: OpenGraph Crawler Fallback]
    end

    F --> R{Extracted?}
    G --> R
    H --> R
    J --> R
    K --> R
    L --> R
    M --> R

    R -- Yes --> S[Cache Result in Memory]
    S --> Z
    R -- No --> T[Return 404 MEDIA_PRIVATE_OR_UNAVAILABLE]
```

### Strategy Details (`directApi.ts`, `publicGraphql.ts`, `embed.ts`, `profile.ts`, `stories.ts`)
1. **Shared Authenticated Web GraphQL Context (`directApi.ts`)**:
   - Uses `INSTAGRAM_SESSION_ID` / `INSTAGRAM_SESSION_IDS` / `INSTAGRAM_COOKIE` (round-robin across comma-separated tokens, or `X-Instagram-Session` header override).
   - Derives `ds_user_id` from URL-decoded `sessionid` prefixes and caches `{ uid, cookie, csrf, dtsg, lsd }` per token for **8 minutes** in `loggedInContextCache`.
   - Automatically discovers updated `*_instagramRelayOperation` `doc_id`s from Instagram bootloader JS bundles when Meta rotates persisted query IDs:
     - **Posts / Reels / Carousels (`extractWithSession`)**: `PolarisPostRootQuery` (`xdt_api__v1__media__shortcode__web_info`), selecting the highest-resolution progressive MP4 via `pickBestVideoUrl` and guarding against emitting cover images in place of missing Reel/video streams.
     - **Profiles (`fetchUserInfo` + `profile.ts`)**: `PolarisProfilePageContentQuery` (`hd_profile_pic_url_info` uncropped `1080×1080`) run in parallel with fast Chrome-TLS SSR `fetchUserInfoAnonymous` (`xig_user_by_username`), avoiding stale-cookie redirect loops and slow sequential waterfalls.
     - **Stories & Highlights (`fetchReelsMedia` + `stories.ts`)**: `PolarisStoriesV3ReelPageStandaloneQuery` (`xdt_api__v1__feed__reels_media.reels_media`) mapping tray arrays cleanly into `Record<string, InstagramReelTray>`, reporting `STORY_EXPIRED` when trays are empty, and skipping shortcode-only lookups for numeric `storyId`s.
2. **Logged-Out Web GraphQL (`publicGraphql.ts`)**:
   - Fetches anonymous homepage `lsd`/`csrftoken` cookies once every 90s and calls `PolarisLoggedOutDesktopWWWPostRootContentQuery` (current `29859733656967441` with `27130156389949648` fallback) using shared `buildExtractedMediaFromRawItem`.
3. **Public Embed Parser (`embed.ts`)**:
   - Queries `/reel/{shortcode}/embed/`, `/reel/{shortcode}/embed/captioned/`, and `/p/{shortcode}/embed/`.
   - Checks JSON-LD, `video_url`, `playable_url`, `<video src="...">`, and `GraphSidecar` carousels, and skips returning a thumbnail photo whenever `isReelHint` or video markers (`"is_video":true`, `GraphVideo`, `VideoObject`) are present without a video URL.
4. **OpenGraph Fallback (`opengraph.ts`)**:
   - Emulates social crawler user agents as last resort. When a Reel degrades to a cover photo only (`type !== "video"`), `index.ts` skips caching that degraded result so retries stay unblocked.

---

## 5. Media Proxy & Streaming Engine (`/api/v1/stream`)

Instagram CDN URLs (`*.cdninstagram.com`, `*.fbcdn.net`) enforce referer/hotlinking checks and cross-origin policies. `GET /api/v1/stream` handles previews and downloads:

- **Endpoint**: `GET /api/v1/stream?url=<encoded_cdn_url>&filename=<name>&type=<mp4|jpg>&preview=<true|false>`
- **Features**:
  - Validates upstream URLs with `validateSafeCdnUrl`.
  - Forwards `Range` headers and returns `206 Partial Content` for instant MP4 seeking.
  - Enforces a `300 MB` limit (`MAX_STREAM_BYTES`).
  - Sanitizes filenames and enforces `Content-Disposition: attachment` for downloads or `inline` when `preview=true`.
- **UI Preview & Download Behavior (`ResultCard.tsx`)**:
  - Renders direct CDN `<img>` tags with `referrerPolicy="no-referrer"` and **without** `crossOrigin="anonymous"` (avoiding CDN CORS preflight blocks while retaining `/api/v1/stream?preview=true` error fallback).
  - Keeps same-origin `/api/v1/stream` download `<a>` tags without `target="_blank"` so browsers trigger clean downloads instead of popup-blocked or blank tabs.

---

## 6. Security Architecture (`src/lib/security`)

- **SSRF Protection (`ssrf.ts`)**:
  - Allowlists Instagram hosts (`instagram.com`, `www.instagram.com`, `m.instagram.com`, `instagr.am`, `scontent.cdninstagram.com`) and CDN suffixes (`.cdninstagram.com`, `.fbcdn.net`, `.instagram.com`, etc.).
  - Supports bare and `@` handles including dotted usernames (e.g. `@virat.kohli`, `virat.kohli`) plus protocol-less `m.instagram.com/` and `instagr.am/` URLs while rejecting plain domain TLDs, IPs, loopback, private subnets, link-local metadata (`169.254.169.254`), and integer/hex/IPv4-mapped IPv6 forms, with a 60s DNS lookup cache.
- **Rate Limiting (`ratelimit.ts`)**:
  - Sliding-window in-memory limiter (default `30` requests per `60,000 ms`, returning `429` with `Retry-After`).
- **URL Sanitization (`sanitize.ts`) & `instagramLinks.ts`**:
  - Extracts Instagram URLs from pasted mobile share text, unwraps `l.instagram.com/?u=...`, handles `/share/` tokens, `/@username/`, profile tabs (`/reels/`, `/tagged/`, `/saved/`, `/channel/`), `/stories/username/id/`, `/stories/highlights/id/`, `/s/token`, `/reel/`, `/p/`, and `/tv/`.
- **CORS (`cors.ts`)**:
  - Evaluates `Origin` against `ALLOWED_ORIGINS` (including `capacitor://localhost` and `ionic://localhost`).

---

## 7. API Specification

### `POST /api/v1/download`
Extracts media metadata and streamable URLs from an Instagram URL or username.

- **Headers**:
  - `Content-Type: application/json`
  - `X-Instagram-Session: <token>` *(Optional per-request session override)*
- **Request Body**:
  ```json
  {
    "url": "https://www.instagram.com/reel/DZZ8lRptve1/",
    "type": "reels"
  }
  ```
  *(Also accepts `"tool"` as an alias for `"type"`, plus optional `"username"`.)*
- **Success Response (HTTP `200`)**: Returns `{ success: true, timestamp, data: ExtractedMediaData }`.
- **Error Response (HTTP `400` / `401` / `403` / `404` / `429` / `500`)**: Returns `{ success: false, error: { code, message, suggestion } }`.

### `GET /api/v1/health`
Returns service health, version, `sessionConfigured` boolean, `proxyConfigured` boolean, supported endpoints, and `uptimeSeconds`.

---

## 8. Configuration & Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://igworld-chi.vercel.app` | Primary public domain used in metadata & SEO |
| `NEXT_PUBLIC_BASE_URL` | Yes | `https://igworld-chi.vercel.app` | Canonical domain fallback for SEO, sitemap, Open Graph |
| `PORT` | No | `3000` | Port for local server |
| `NODE_ENV` | No | `production` | Runtime environment |
| `ALLOWED_ORIGINS` | No | See `.env.example` | Comma-separated CORS allowlist |
| `RATE_LIMIT_MAX_REQUESTS` | No | `30` | Max requests per rate-limit window |
| `RATE_LIMIT_WINDOW_MS` | No | `60000` | Rate-limit window in milliseconds |
| `INSTAGRAM_SESSION_ID` | No | `""` | Server-side session token enabling `1080×1080` profiles, Stories, and gated Reels |
| `INSTAGRAM_SESSION_IDS` | No | `""` | Comma-separated worker tokens rotated round-robin |
| `INSTAGRAM_COOKIE` | No | `""` | Alternate env var accepted for session tokens |
| `REDIS_URL` | No | `""` | Optional Redis connection URL |
| `HTTP_PROXY` / `HTTPS_PROXY` | No | `""` | Optional upstream proxy URL |
| `NEXT_PUBLIC_GOOGLE_ADSENSE_ID` | No | `""` | Optional Google AdSense publisher ID |
| `NEXT_PUBLIC_ADSENSE_SLOT_LEADERBOARD` | No | `""` | Optional leaderboard ad slot ID |
| `NEXT_PUBLIC_ADSENSE_SLOT_RECTANGLE` | No | `""` | Optional rectangle ad slot ID |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | `""` | Google Search Console verification token |

---

## 9. Development & Verification Workflows

```bash
# Development server (http://localhost:3000)
npm run dev

# TypeScript typecheck
npm test        # runs tsc --noEmit

# ESLint check
npm run lint

# Production build & server
npm run build
npm run start
```

> **Windows Sandbox Note**: On Windows, `npm run build` (`next build` with Turbopack) and long-running `npm run start` server processes may need to run outside sandboxed restrictions due to symlink/junction and worker permissions.

---

## 10. Key Development Rules & Gotchas

1. **Next.js 16 Conventions**: Follow `AGENTS.md` and `node_modules/next/dist/docs/` for Next.js 16 APIs.
2. **Node.js Runtime on APIs**: Routes under `src/app/api/v1/` declare `export const runtime = "nodejs"` for native `dns`, `Buffer`, and stream forwarding.
3. **Never Leak Secrets**: Keep `INSTAGRAM_SESSION_ID` and cookie tokens strictly inside server modules (`src/lib/extractor/*`); never log or send them to client components.
4. **Route Downloads Through `/api/v1/stream`**: Direct CDN links in `<a download>` fail cross-origin across browsers and lack `Content-Disposition: attachment`. Always omit `target="_blank"` on same-origin stream `download` anchors, and omit `crossOrigin="anonymous"` on direct CDN preview `<img>` elements.
5. **Respect Caching Rules**: `mediaCache` caches resolved Profiles (both `1080×1080` HD and anonymous `150×150` fallbacks), Reels, Posts, Carousels, and Stories cleanly while skipping `mediaCache` only for `sessionOverride` requests and degraded cover-photo-only Reel fallbacks (`extractFromOpenGraph`).
6. **VidoVista Branding Consistency**: The companion app name is strictly **VidoVista - Video Player App** (`VIDOVISTA_APP` in `src/lib/constants.ts`), and `VidoVistaPromoModal` displays per visit with a dismiss (`×`) button.

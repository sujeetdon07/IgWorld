# IgWorld — Instagram Media Downloader & REST API

**IgWorld** is a fast, privacy-first **Instagram Media Downloader** built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. Download public Instagram **Reels, Videos, Photos, Carousels, Stories, Highlights, IGTV, Profile Pictures (up to 1080×1080 HD), and `instagram.com/share/` links** with zero user login required.

---

## Key Features

- **All Instagram Formats Supported**:
  - **Reels & Videos (`1080p Full HD MP4`)** — including `instagram.com/share/` mobile share links and logged-out-gated Reels via authenticated GraphQL when configured.
  - **Photos & Carousels** — multi-slide albums with mixed HD JPG & MP4 items.
  - **Instagram Stories & Highlights** — full 24-hour Story trays, single Story URLs, and `/s/` Highlight links.
  - **Profile Pictures (HD Avatar)** — supports usernames, `@handles` (including dotted handles like `@virat.kohli`), `m.instagram.com/`, and profile URLs (`1080×1080` original JPG with an active server session cookie).
  - **IGTV** — long-form Instagram video downloads.
- **High Performance & Low Latency**:
  - Chrome-TLS emulation via `impit`, in-memory TTL response caching, request deduplication, DNS lookup caching, and zero-JS native `<details>` FAQ accordions.
- **Streaming Proxy with Byte-Range Seeking**:
  - `GET /api/v1/stream` handles `Range` / `206 Partial Content` streaming, filename sanitization, and clean `attachment` headers for reliable mobile and desktop saves.
- **Security Built In**:
  - SSRF domain/IP/private-subnet validation (`src/lib/security/ssrf.ts`), sliding-window IP rate limiting, URL/handle sanitization, and configurable CORS.
- **SEO & Companion Integration**:
  - Dedicated tool landing pages, step-by-step guides (`/how-to-download-instagram`, `/instagram-downloader-without-login`, iPhone & Android Reel guides), dynamic `sitemap.xml`, `robots.txt`, `/llms.txt`, Schema.org JSON-LD, and integrated **VidoVista - Video Player App** promotion.

---

## Tech Stack

- **Framework**: Next.js `16.3.5` (App Router, Turbopack)
- **UI**: React `19.2.8`, Tailwind CSS v4, Lucide Icons
- **Language**: TypeScript `5` (Strict Mode)
- **Extraction Client**: `impit` (`^0.14.9`)

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and adjust values as needed:

```bash
cp .env.example .env.local
```

Key environment variables:

- `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_BASE_URL` — Canonical site URL for SEO, sitemap, and Open Graph.
- `INSTAGRAM_SESSION_ID` *(or comma-separated `INSTAGRAM_SESSION_IDS`)* — Optional server-side Instagram `sessionid` cookie enabling full `1080×1080` HD profile avatars, active Story trays, and logged-out-gated Reels via authenticated Web GraphQL. Never expose this to client code.
- `RATE_LIMIT_MAX_REQUESTS` / `RATE_LIMIT_WINDOW_MS` — API rate-limit settings (default `30` requests per `60000ms`).
- `ALLOWED_ORIGINS` — Comma-separated CORS origin allowlist.

### 3. Run Locally

```bash
# Development server
npm run dev

# Or production build + start
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm test` | Run TypeScript typecheck (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Build production bundle (`next build`) |
| `npm run start` | Start production server (`next start`) |

---

## API Endpoints

### `POST /api/v1/download`

Extracts media metadata and proxied download links for any public Instagram link or `@username`.

```json
{
  "url": "https://www.instagram.com/reel/DZZ8lRptve1/",
  "type": "reels"
}
```

### `GET /api/v1/stream`

Streams SSRF-validated Instagram CDN images and MP4 videos (`Range` / `206 Partial Content`, `Content-Disposition: attachment` or `inline` with `preview=true`).

### `GET /api/v1/health`

Returns API health status, version, supported endpoints, `sessionConfigured`, `proxyConfigured`, and `uptimeSeconds`.

---

## Project Architecture

See [memory.md](./memory.md) for the complete module map, extraction cascade (`PolarisPostRootQuery`, `PolarisProfilePageContentQuery`, `PolarisStoriesV3ReelPageStandaloneQuery`, logged-out GraphQL, Embed, OpenGraph), SSRF/security controls, and Next.js 16 guidelines.

import Link from "next/link";
import Image from "next/image";
import {
  Film,
  History,
  Image as ImageIcon,
  Layers,
  User,
  Bookmark,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  Laptop,
  ShieldCheck,
  Zap,
  Sliders,
  Video,
  Tv,
  Play,
  ExternalLink
} from "lucide-react";
import { DownloaderForm } from "@/components/downloader/DownloaderForm";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { AdSlot } from "@/components/monetization/AdSlot";
import { CONTENT_UPDATED, TOOLS, SITE_URL, VIDOVISTA_APP } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Instagram Downloader — Save Public Reels, Videos, Photos & Stories | IgWorld",
  description:
    "Free no-login Instagram downloader (IG & Insta video saver) for public Reels MP4 with audio, HD photos, multi-photo carousels, stories, highlights, and profile pictures (DP). Supports instagram.com/share/ links.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "instagram downloader",
    "ig downloader",
    "insta video downloader",
    "download instagram reels with audio",
    "instagram reels downloader without watermark",
    "instagram video downloader mp4",
    "instagram story viewer and downloader",
    "instagram carousel downloader",
    "insta dp downloader",
    "instagram share link downloader",
    "save instagram reels to iphone camera roll",
    "instagram downloader",
    "download instagram reels",
    "instagram video downloader",
    "save instagram story",
    "ig downloader",
    "insta video downloader",
    "download instagram reels with audio",
    "instagram reels downloader without watermark",
    "instagram video downloader mp4",
    "instagram story viewer and downloader",
    "instagram carousel downloader",
    "instagram photo downloader",
    "instagram profile picture downloader",
    "insta dp downloader",
    "instagram share link downloader",
    "download instagram reels without watermark",
    "save instagram reels to iphone camera roll",
    "instagram pfp downloader",
    "instagram profile downloader",
    "instagram profile picture download",
    "download instagram profile picture",
    "instagram profile photo download",
    "insta dp download",
    "download profile Instagram",
    "instagram profile photo downloader",
    "instagram profile pic downloader",
    "insta profile pic downloader",
    "insta profile download",
    "insta profile pic download",
    "instagram story download 1080p",
    "insta pdp",
    "download ig pfp",
    "instagram profile picture downloader",
    "download ig profile",
    "insta profile downloader",
    "download instagram profile picture hd",
    "ig profile picture downloader",
    "download insta profile pic",
    "instagram post download high resolution",
    "instagram carousel download images",
    "instagram profile down",
    "ig carousel download",
    "insta pfp download",
    "how to download instagram profile picture",
    "profile picture download",
    "instagram profile dl",
    "download instagram photo profile",
    "download instagram profile pic",
    "instagram download profile picture",
    "instagram profile picture hd",
    "insta profile picture downloader",
  ],
});

const HOME_FAQS = [
  {
    question: "Is IgWorld free and safe to use without logging in?",
    answer:
      "Yes. IgWorld is free to use in your browser and never asks for your Instagram username, password, or session cookies. Avoiding third-party apps that request your Instagram login protects your account from phishing and automated-activity restrictions.",
  },
  {
    question: "Which Instagram links and media formats are supported?",
    answer:
      "IgWorld supports public Reels (/reel/ and /share/reel/), Feed Videos, Photos (/p/ and /share/p/), Carousels (photo and video slides), 24-hour Stories (/stories/username/), Highlights (/stories/highlights/ and /s/ tokens), Profile Pictures (@username or profile URL), and IGTV (/tv/).",
  },
  {
    question: "How do I save an Instagram Reel to my iPhone Camera Roll?",
    answer:
      "Copy the Reel link in the Instagram app, paste it into IgWorld, and tap Download MP4 Video. On iOS Safari, open the saved file in the Files app (Downloads), tap Share, and choose Save Video to move it to your Photos Camera Roll.",
  },
  {
    question: "Do new instagram.com/share/ copy links work?",
    answer:
      "Yes. Links like instagram.com/share/reel/TOKEN or instagram.com/share/TOKEN are redirects rather than the post shortcode. IgWorld follows the redirect to the canonical /reel/ or /p/ page and strips tracking parameters like igsh before fetching the file.",
  },
  {
    question: "Are Reels and videos downloaded with audio and without a watermark?",
    answer:
      "Yes. IgWorld proxies the original MP4 container served by Instagram's CDN (up to 300 MB per file), preserving the published resolution and audio track without adding an IgWorld watermark.",
  },
  {
    question: "Can IgWorld download posts or stories from private Instagram accounts?",
    answer:
      "No. IgWorld only accesses publicly available Instagram content. Private accounts, follower-only posts, and expired 24-hour stories are not supported.",
  },
  {
    question: "Where are downloaded files saved on Android and desktop?",
    answer:
      "On Android Chrome, saved MP4 videos and JPG photos go straight to your device's Downloads folder and appear in your Gallery. On Windows, macOS, and Linux, files save to your browser's default Downloads folder.",
  },
];

const EXPLORE_TOOLS = [
  {
    tool: TOOLS.reels,
    icon: Film,
    desc: "Save public Instagram Reels as MP4 files with original audio.",
  },
  {
    tool: TOOLS.video,
    icon: Video,
    desc: "Download public Instagram feed videos in standard MP4 format.",
  },
  {
    tool: TOOLS.post,
    icon: ImageIcon,
    desc: "Save single feed photos and posts in published JPG quality.",
  },
  {
    tool: TOOLS.carousel,
    icon: Layers,
    desc: "Preview and download photo and video slides from carousel albums.",
  },
  {
    tool: TOOLS.story,
    icon: History,
    desc: "Save active 24-hour public Instagram stories without signing in.",
  },
  {
    tool: TOOLS.highlights,
    icon: Bookmark,
    desc: "Download public Story Highlights including short /s/ share links.",
  },
  {
    tool: TOOLS.profile,
    icon: User,
    desc: "Preview square or circular avatars and download full available profile JPGs.",
  },
  {
    tool: TOOLS.igtv,
    icon: Tv,
    desc: "Save public IGTV (/tv/) broadcasts in MP4 with byte-range streaming.",
  },
];

const JSON_LD_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${SITE_URL}/#app`,
      name: "IgWorld — Instagram Media Downloader",
      alternateName: ["IG Downloader", "Insta Video Downloader", "IgWorld Reels & Story Saver"],
      url: SITE_URL,
      inLanguage: "en",
      applicationCategory: "UtilitiesApplication",
      applicationSubCategory: "Social Media Downloader",
      operatingSystem: "All (iOS, Android, Windows, macOS, Linux)",
      browserRequirements: "Requires JavaScript. Works in Safari, Chrome, Edge, and Firefox.",
      softwareRequirements: "Modern web browser with internet access",
      permissions: "No Instagram account login or special device permissions required",
      isAccessibleForFree: true,
      dateModified: CONTENT_UPDATED,
      publisher: { "@id": `${SITE_URL}/#organization` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Download public Instagram Reels as MP4 with audio and no watermark",
        "Resolve instagram.com/share/ redirect links automatically",
        "Download public feed videos, photos, multi-photo carousels, stories, highlights, IGTV, and profile pictures (DP)",
        "No Instagram login or browser extension required",
        "HTTP byte-range streaming up to 300 MB per file",
      ],
      keywords:
        "instagram downloader, ig downloader, insta video downloader, download instagram reels with audio, ig story saver, insta dp downloader, instagram carousel downloader",
      description:
        "Free browser-based Instagram downloader for public Reels, videos, photos, carousels, stories, highlights, and profile pictures. Supports /share/ links with no login required.",
    },
    {
      "@type": "HowTo",
      name: "How to Download Instagram Reels, Videos, and Photos",
      description: "Three steps to save public Instagram media directly in your web browser.",
      step: [
        {
          "@type": "HowToStep",
          name: "Copy the Instagram Link",
          text: "Open Instagram, tap Share on any public Reel, Story, or Post, and choose Copy Link (including /share/ links).",
          position: 1,
        },
        {
          "@type": "HowToStep",
          name: "Paste into the Downloader",
          text: "Paste the link or @username into the IgWorld input box. IgWorld detects the format and resolves the public CDN file.",
          position: 2,
        },
        {
          "@type": "HowToStep",
          name: "Save Your MP4 or JPG File",
          text: "Preview your media and click Download to save the original MP4 video or JPG photo to your device.",
          position: 3,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: HOME_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

const EXPLORE_TOOL_META: Record<string, { bg: string; text: string; border: string; glow: string; badge: string }> = {
  reels: { bg: "bg-[#e1306c]/10", text: "text-[#e1306c]", border: "hover:border-[#e1306c]/40", glow: "hover:shadow-[0_10px_30px_rgba(225,48,108,0.15)]", badge: "Reels" },
  video: { bg: "bg-[#6366f1]/10", text: "text-[#6366f1]", border: "hover:border-[#6366f1]/40", glow: "hover:shadow-[0_10px_30px_rgba(99,102,241,0.15)]", badge: "MP4 Video" },
  post: { bg: "bg-[#06b6d4]/10", text: "text-[#06b6d4]", border: "hover:border-[#06b6d4]/40", glow: "hover:shadow-[0_10px_30px_rgba(6,182,212,0.15)]", badge: "HD Photos" },
  carousel: { bg: "bg-[#a855f7]/10", text: "text-[#a855f7]", border: "hover:border-[#a855f7]/40", glow: "hover:shadow-[0_10px_30px_rgba(168,85,247,0.15)]", badge: "Slides & Albums" },
  story: { bg: "bg-[#f97316]/10", text: "text-[#f97316]", border: "hover:border-[#f97316]/40", glow: "hover:shadow-[0_10px_30px_rgba(249,115,22,0.15)]", badge: "24h Stories" },
  highlights: { bg: "bg-[#eab308]/10", text: "text-[#eab308]", border: "hover:border-[#eab308]/40", glow: "hover:shadow-[0_10px_30px_rgba(234,179,8,0.15)]", badge: "Archive" },
  profile: { bg: "bg-[#10b981]/10", text: "text-[#10b981]", border: "hover:border-[#10b981]/40", glow: "hover:shadow-[0_10px_30px_rgba(16,185,129,0.15)]", badge: "Full DP" },
  igtv: { bg: "bg-[#ec4899]/10", text: "text-[#ec4899]", border: "hover:border-[#ec4899]/40", glow: "hover:shadow-[0_10px_30px_rgba(236,72,153,0.15)]", badge: "Series" },
};

export default function HomePage() {
  return (
    <div className="space-y-14 sm:space-y-16 pb-20">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_DATA) }}
      />

      {/* 1. PRIMARY HERO & DOWNLOADER DOCK WITH AMBIENT AURORA MESH */}
      <section className="relative pt-7 sm:pt-10 pb-4 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="ambient-aura-pink" />
        <div className="ambient-aura-orange" />
        <div className="ambient-aura-purple" />

        <div className="relative z-10 max-w-[860px] mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-4 sm:mb-5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-md text-[var(--text-secondary)] text-[11px] sm:text-xs font-semibold shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10b981]"></span>
            </span>
            <span className="font-bold text-[var(--text-primary)]">IgWorld</span>
            <span className="text-[var(--text-muted)]">•</span>
            <span className="text-[#e1306c] font-bold">Original Quality</span>
            <span className="text-[var(--text-muted)] hidden xs:inline">•</span>
            <span className="hidden xs:inline">Zero Login</span>
          </div>

          <h1 className="text-[28px] sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.15]">
            Download Instagram{" "}
            <span className="gradient-text-insta">Videos, Reels</span> &amp; Photos
          </h1>

          <p className="mt-3 sm:mt-4 text-xs sm:text-[15px] text-[var(--text-secondary)] max-w-3xl mx-auto leading-relaxed">
            Save public Instagram <strong className="font-semibold text-[var(--text-primary)]">Reels with original audio</strong>, <strong className="font-semibold text-[var(--text-primary)]">HD photos</strong>, <strong className="font-semibold text-[var(--text-primary)]">carousel slides</strong>, <strong className="font-semibold text-[var(--text-primary)]">24-hour Stories</strong>, <strong className="font-semibold text-[var(--text-primary)]">Highlights</strong>, and <strong className="font-semibold text-[var(--text-primary)]">full-size Profile Pictures (DP)</strong> in the original MP4 or JPG quality—with zero watermarks, apps, or login. Paste any public link, <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)] text-[11px] sm:text-xs border border-[var(--border-subtle)]">instagram.com/share/</code> link, or <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)] text-[11px] sm:text-xs border border-[var(--border-subtle)]">@username</code> below.
          </p>
        </div>

        {/* Downloader Dock */}
        <div className="relative z-10 mt-6 sm:mt-8">
          <DownloaderForm
            toolType="reels"
            showTabs={true}
          />
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section className="max-w-[860px] mx-auto px-4">
        <div className="py-3.5 px-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md flex flex-wrap items-center justify-around gap-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] shadow-xs">
          <div className="flex items-center gap-2 font-medium">
            <div className="w-5 h-5 rounded-full bg-[#10b981]/15 flex items-center justify-center text-[#10b981]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span>No login required</span>
          </div>
          <span className="text-[var(--border-subtle)] hidden sm:inline">•</span>
          <div className="flex items-center gap-2 font-medium">
            <div className="w-5 h-5 rounded-full bg-[#e1306c]/15 flex items-center justify-center text-[#e1306c]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span className="text-[var(--text-primary)] font-semibold">Original MP4 &amp; JPG</span>
          </div>
          <span className="text-[var(--border-subtle)] hidden sm:inline">•</span>
          <div className="flex items-center gap-2 font-medium">
            <div className="w-5 h-5 rounded-full bg-[#3b82f6]/15 flex items-center justify-center text-[#3b82f6]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span>/share/ links supported</span>
          </div>
          <span className="text-[var(--border-subtle)] hidden sm:inline">•</span>
          <div className="flex items-center gap-2 font-medium">
            <div className="w-5 h-5 rounded-full bg-[#f97316]/15 flex items-center justify-center text-[#f97316]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span>No watermark added</span>
          </div>
        </div>
      </section>

      {/* ANSWER-FIRST SPECIFICATION TABLE FOR SEARCH & AI EXTRACTORS */}
      <section className="max-w-[840px] mx-auto px-4 sm:px-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
          What can you download from Instagram with IgWorld?
        </h2>
        <p>
          IgWorld is a fast, browser-based IG downloader (also used as an Insta video saver, story saver, and Insta DP viewer) that saves publicly accessible Instagram media in the same MP4 or JPG format Instagram published, up to 300 MB per file, without watermarks or account sign-in. Share redirects (<code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/reel/</code>, <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">/share/p/</code>) are resolved automatically, and tracking parameters such as <code className="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-primary)]">igsh</code> are ignored. Updated {CONTENT_UPDATED}. Read the{" "}
          <Link href="/how-to-download-instagram" className="text-[#e1306c] font-semibold hover:underline">
            Instagram link formats &amp; download guide
          </Link>
          ,{" "}
          <Link href="/instagram-share-link-downloader" className="text-[#e1306c] font-semibold hover:underline">
            /share/ link guide
          </Link>
          , or{" "}
          <Link href="/save-instagram-reels-to-iphone-camera-roll" className="text-[#e1306c] font-semibold hover:underline">
            iPhone Camera Roll guide
          </Link>
          .
        </p>
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <caption className="sr-only">Supported Instagram formats, links, and constraints</caption>
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Content Type</th>
                <th className="px-4 py-3 font-semibold">Accepted Link / Input</th>
                <th className="px-4 py-3 font-semibold">Saved Format</th>
                <th className="px-4 py-3 font-semibold">Availability</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Reel", "/reel/CODE, /username/reel/CODE, /share/reel/TOKEN", "MP4 (with audio)", "Public accounts"],
                ["Feed Video / IGTV", "/p/CODE, /tv/CODE, /share/TOKEN", "MP4 (up to 300 MB)", "Public accounts"],
                ["Photo / Single Post", "/p/CODE, /username/p/CODE, /share/p/TOKEN", "JPG", "Public accounts"],
                ["Carousel Album", "/p/CODE (multi-slide)", "JPG & MP4 per slide", "Public accounts"],
                ["Story", "/stories/username/ or /stories/username/ID", "MP4 or JPG", "Public, active 24h"],
                ["Highlight", "/stories/highlights/ID or /s/TOKEN", "MP4 or JPG", "Public profiles"],
                ["Profile Picture (DP)", "@username or instagram.com/username/", "JPG (up to 1080×1080)", "Public profiles"],
                ["Private Account", "Any private profile or follower-only link", "Not supported", "Blocked by design"],
              ].map(([format, link, file, availability]) => (
                <tr key={format} className="border-t border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]/50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">{format}</td>
                  <td className="px-4 py-3 font-mono text-[11px] sm:text-xs">{link}</td>
                  <td className="px-4 py-3">{file}</td>
                  <td className="px-4 py-3">{availability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ADVERTISEMENT 1 */}
      <AdSlot type="leaderboard" />

      {/* 3. HOW IT WORKS */}
      <section className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-9 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#e1306c] px-3 py-1 rounded-full bg-[#e1306c]/10">
            Simple 3-Step Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            How to Download Instagram Media
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-lg mx-auto">
            Save public Instagram content directly to your device in three straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="colorful-card p-6 text-left space-y-3 group">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e1306c] to-[#fd1d1d] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                01
              </span>
              <span className="text-xs font-semibold text-[#e1306c]">Copy Link</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              Copy the Instagram Link
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Open Instagram on your phone or browser, tap the Share icon on any public Reel, Story, or Post, and choose &quot;Copy Link&quot;.
            </p>
          </div>

          <div className="colorful-card p-6 text-left space-y-3 group">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#833ab4] to-[#e1306c] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                02
              </span>
              <span className="text-xs font-semibold text-[#833ab4]">Paste &amp; Fetch</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              Paste into the Downloader
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Paste the link (or @username for profile DPs) into the box above. IgWorld resolves /share/ redirects and fetches the public media.
            </p>
          </div>

          <div className="colorful-card p-6 text-left space-y-3 group">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#f77737] to-[#fcaf45] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                03
              </span>
              <span className="text-xs font-semibold text-[#f77737]">Instant Save</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              Save Your MP4 or JPG File
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Preview your media in the browser and click Download to save the original MP4 video or JPG photo to your device storage.
            </p>
          </div>
        </div>
      </section>

      {/* 4. EXPLORE ALL 8 DOWNLOADER UTILITIES */}
      <section className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-9 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#6366f1] px-3 py-1 rounded-full bg-[#6366f1]/10">
            Dedicated Media Tools
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Supported Instagram Downloader Tools
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Specialized pages for every public Instagram format.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5">
          {EXPLORE_TOOLS.map((item) => {
            const Icon = item.icon;
            const meta = EXPLORE_TOOL_META[item.tool.id] || {
              bg: "bg-[#e1306c]/10",
              text: "text-[#e1306c]",
              border: "hover:border-[#e1306c]/40",
              glow: "hover:shadow-[0_10px_30px_rgba(225,48,108,0.15)]",
              badge: item.tool.shortName,
            };

            return (
              <Link
                key={item.tool.id}
                href={`/${item.tool.slug}`}
                className={`colorful-card p-5 flex flex-col justify-between group transition-all ${meta.border} ${meta.glow}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center ${meta.text} transition-transform group-hover:scale-110 shadow-2xs`}>
                      <Icon className="w-5 h-5 stroke-[1.8]" />
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${meta.bg} ${meta.text}`}>
                      {meta.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm sm:text-base text-[var(--text-primary)] group-hover:${meta.text} transition-colors`}>
                      {item.tool.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                  <span>Open downloader</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 group-hover:text-[#e1306c] transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. WHY NO-LOGIN BROWSER TOOLS BEAT DOWNLOADER APPS */}
      <section className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="colorful-card p-6 sm:p-10 border border-[var(--border-subtle)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#e1306c]/10 to-[#f77737]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center max-w-xl mx-auto mb-9 space-y-2 relative z-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#10b981] px-3 py-1 rounded-full bg-[#10b981]/10">
              Account Safety &amp; Speed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Why Use a No-Login Browser Downloader?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Designed to avoid the credential risks, broken Play Store apps, and re-encoding found in typical downloader utilities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1 relative z-10">
            <div className="space-y-2.5 p-4 rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)]">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shadow-2xs">
                <Zap className="w-5 h-5 stroke-[2]" />
              </div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm sm:text-base">No Password Risk</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Third-party apps that ask you to &quot;Log in with Instagram&quot; risk credential theft or account flags. IgWorld never asks for your login.
              </p>
            </div>

            <div className="space-y-2.5 p-4 rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)]">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shadow-2xs">
                <Sliders className="w-5 h-5 stroke-[2]" />
              </div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm sm:text-base">Original CDN Media</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Files stream directly from Instagram&apos;s CDN over HTTPS with HTTP byte-range support—no lossy re-encoding or added watermarks.
              </p>
            </div>

            <div className="space-y-2.5 p-4 rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)]">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shadow-2xs">
                <ShieldCheck className="w-5 h-5 stroke-[2]" />
              </div>
              <h3 className="font-bold text-[var(--text-primary)] text-sm sm:text-base">Zero Permanent Storage</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Resolved media streams straight to your browser without saving video or image files permanently on disk.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ADVERTISEMENT 2 */}
      <AdSlot type="leaderboard" />

      {/* 6. DEVICE SAVE GUIDE (IPHONE, ANDROID & DESKTOP) */}
      <section className="max-w-[840px] mx-auto px-4 sm:px-6 space-y-5 text-xs sm:text-sm leading-relaxed">
        <div className="text-center sm:text-left space-y-1">
          <span className="text-xs font-bold uppercase tracking-widest text-[#06b6d4] px-3 py-1 rounded-full bg-[#06b6d4]/10 inline-block">
            Cross-Platform Guide
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Where Saved Files Go on iPhone, Android &amp; Desktop
          </h2>
        </div>
        <p className="text-[var(--text-secondary)]">
          IgWorld works directly inside mobile and desktop browsers without installing an app or extension. Here is where each device places your downloaded MP4 or JPG file:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="colorful-card p-5 space-y-2.5">
            <div className="flex items-center gap-2.5 font-bold text-[var(--text-primary)] text-sm sm:text-base">
              <div className="w-8 h-8 rounded-lg bg-[#e1306c]/10 text-[#e1306c] flex items-center justify-center">
                <Smartphone className="w-4.5 h-4.5 stroke-[2]" />
              </div>
              <span>Mobile (iPhone Safari &amp; Android Chrome)</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              On <strong>iPhone/iPad (Safari)</strong>, files save into the <strong>Files</strong> app under Downloads; open the video, tap Share, and select <strong>Save Video</strong> to move it to Photos. On <strong>Android</strong>, files save directly to your <strong>Downloads</strong> folder and Gallery.
            </p>
          </div>

          <div className="colorful-card p-5 space-y-2.5">
            <div className="flex items-center gap-2.5 font-bold text-[var(--text-primary)] text-sm sm:text-base">
              <div className="w-8 h-8 rounded-lg bg-[#6366f1]/10 text-[#6366f1] flex items-center justify-center">
                <Laptop className="w-4.5 h-4.5 stroke-[2]" />
              </div>
              <span>Desktop (macOS, Windows &amp; Linux)</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              In Chrome, Firefox, Edge, or Safari on desktop, clicking Download saves the original MP4 or JPG straight to your browser&apos;s default <strong>Downloads</strong> directory with a clean filename.
            </p>
          </div>
        </div>
      </section>

      {/* 6B. COMPANION ANDROID PLAYER PROMO (VIDOVISTA) */}
      <section className="max-w-[920px] mx-auto px-4">
        <div className="colorful-card p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 items-center gap-6 border border-[#e1306c]/25 bg-gradient-to-br from-[#833ab4]/5 via-[#e1306c]/5 to-[#f77737]/5">
          <div className="md:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#e1306c]">
              <span>Recommended Companion App for Android</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Watch Your Downloaded Reels Offline with {VIDOVISTA_APP.name}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Saved MP4 Reels, Stories, and IGTV videos using IgWorld? Play and organize your offline video library smoothly on Android with {VIDOVISTA_APP.name} on Google Play.
            </p>
            <div className="pt-1">
              <a
                href={VIDOVISTA_APP.playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3 rounded-xl btn-gradient-insta font-semibold text-sm inline-flex items-center justify-center gap-2 select-none"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Get on Google Play</span>
                <ExternalLink className="w-3.5 h-3.5 stroke-[2]" />
              </a>
            </div>
          </div>

          <a
            href={VIDOVISTA_APP.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="md:col-span-6 block rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-md hover:shadow-xl transition-shadow"
            aria-label={`Get ${VIDOVISTA_APP.name} on Google Play`}
          >
            <Image
              src="/vidovista-promo.svg"
              alt={`${VIDOVISTA_APP.name} — Watch saved Instagram Reels and MP4 videos offline on Android`}
              width={1200}
              height={720}
              unoptimized
              className="w-full h-auto block"
            />
          </a>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}

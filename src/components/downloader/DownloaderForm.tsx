"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Clipboard,
  X,
  ArrowDownToLine,
  Loader2,
  AlertCircle,
  Link2,
  AtSign,
  RotateCcw
} from "lucide-react";
import { normalizePastedInstagramInput } from "@/lib/instagramLinks";
import { ExtractedMediaData, ExtractionErrorCode, ToolType } from "@/lib/types/api";
import { ToolTabs } from "./ToolTabs";

const ResultCard = dynamic(
  () => import("./ResultCard").then((mod) => mod.ResultCard),
  { ssr: false }
);

const SYSTEM_KEYWORDS = new Set([
  "explore",
  "direct",
  "stories",
  "reel",
  "reels",
  "tv",
  "p",
  "s",
  "share",
  "accounts",
  "about",
  "legal",
  "developer",
  "privacy",
  "terms",
]);

function LoadingProgressBar() {
  const [progress, setProgress] = useState(35);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(90, prev + 15));
    }, 350);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="product-card p-4 space-y-2.5 animate-in fade-in duration-150">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center gap-2 text-[var(--text-primary)] font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-[#e1306c] stroke-[2]" />
          <span>Fetching media stream directly from Instagram...</span>
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)]">Resolving CDN</span>
      </div>
      <div className="w-full bg-[var(--bg-subtle)] rounded-full h-1.5 overflow-hidden">
        <div
          className="bg-[#e1306c] h-1.5 transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

interface DownloaderFormProps {
  toolType?: ToolType;
  placeholderText?: string;
  showTabs?: boolean;
}

/**
 * Detects if the input is an account URL or username and extracts the handle
 */
function extractAccountUsername(inputUrl: string): string | null {
  const trimmed = inputUrl.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();

  // Exclude explicit post/reel/story/highlight/tv paths
  if (
    lower.includes("/reel/") ||
    lower.includes("/reels/") ||
    lower.includes("/stories/") ||
    lower.includes("/s/") ||
    lower.includes("/p/") ||
    lower.includes("/tv/") ||
    lower.includes("/share/")
  ) {
    return null;
  }

  // Direct @handle (including dotted usernames like @cristiano.ronaldo)
  if (lower.startsWith("@")) {
    const handle = lower.slice(1).trim();
    if (/^[a-zA-Z0-9_.-]{1,30}$/.test(handle)) return handle;
  }

  // Profile URL pattern: instagram.com/username or m.instagram.com/@username (including profile tabs)
  const match = lower.match(
    /(?:https?:\/\/)?(?:www\.|m\.)?(?:instagram\.com|instagr\.am)\/@?([a-zA-Z0-9_.-]{1,30})(?:\/(?:reels|tagged|saved|channel))?\/?(?:[?#].*)?$/
  );
  if (match) {
    const candidate = match[1];
    if (!SYSTEM_KEYWORDS.has(candidate)) return candidate;
  }

  // Bare username pattern (supports dotted handles while excluding plain domain names/IPs)
  const looksLikeExternalHost =
    /^\d+(?:\.\d+)+$/.test(trimmed) ||
    trimmed.startsWith(".") ||
    trimmed.endsWith(".") ||
    trimmed.includes("..") ||
    /\.(?:com|net|org|io|co|uk|in|us|de|fr|jp|ru|cn|app|dev|ai|xyz|info|biz|me|tv|gg|ly|gl|to|cc|sh|local|internal|arpa|lan|onion)$/i.test(
      trimmed
    );
  if (/^[a-zA-Z0-9_.-]{1,30}$/.test(trimmed) && !trimmed.includes("/") && !looksLikeExternalHost) {
    if (!SYSTEM_KEYWORDS.has(lower)) return trimmed;
  }

  return null;
}

/**
 * Smart URL detector to determine the actual media type regardless of active tab
 */
function detectInstagramToolType(inputUrl: string, currentTool: ToolType): ToolType {
  const trimmed = inputUrl.trim().toLowerCase();
  if (trimmed.includes("/share/reel") || trimmed.includes("/share/reels") || trimmed.includes("/reel/") || trimmed.includes("/reels/")) {
    return "reels";
  }
  if (trimmed.includes("/share/tv") || trimmed.includes("/tv/")) {
    return "igtv";
  }
  if (trimmed.includes("/share/p") || trimmed.includes("/p/")) {
    return "post";
  }
  if (trimmed.includes("/stories/highlights/") || trimmed.includes("/s/")) {
    return "highlights";
  }
  if (trimmed.includes("/stories/")) {
    return "story";
  }
  if (extractAccountUsername(inputUrl)) {
    return currentTool === "story" ? "story" : "profile";
  }
  return currentTool;
}

export function DownloaderForm({
  toolType = "reels",
  placeholderText = "Paste Instagram link or @username here",
  showTabs = true,
}: DownloaderFormProps) {
  const [activeTool, setActiveTool] = useState<ToolType>(toolType);
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resultData, setResultData] = useState<ExtractedMediaData | null>(null);
  const [error, setError] = useState<{
    code?: ExtractionErrorCode;
    message: string;
    suggestion?: string;
    storyUrl?: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [prevToolProp, setPrevToolProp] = useState(toolType);
  if (prevToolProp !== toolType) {
    setPrevToolProp(toolType);
    setActiveTool(toolType);
  }

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleSelectTab = useCallback((tab: ToolType) => {
    if (tab === activeTool) return;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setResultData(null);
    setActiveTool(tab);
    setError(null);
  }, [activeTool]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUrl(val);
    setResultData(null);
    if (error) setError(null);

    // Auto-detect tool tab when recognizable link is entered
    if (val.trim()) {
      const detected = detectInstagramToolType(val, activeTool);
      if (detected !== activeTool && detected !== "igtv") {
        setActiveTool(detected);
      }
    }
  };

  const handlePaste = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const pasted = normalizePastedInstagramInput(text);
          setUrl(pasted);
          setResultData(null);
          if (error) setError(null);
          const detected = detectInstagramToolType(pasted, activeTool);
          if (detected !== activeTool && detected !== "igtv") {
            setActiveTool(detected);
          }
        }
      }
    } catch {
      inputRef.current?.focus();
    }
  };

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setUrl("");
    setError(null);
    setResultData(null);
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanUrl = normalizePastedInstagramInput(url);
    if (cleanUrl !== url) setUrl(cleanUrl);

    if (!cleanUrl) {
      setError({
        message: "Please enter an Instagram link or username.",
        suggestion: "Copy the link from any public Reel, Story, Post, or Carousel on Instagram.",
      });
      inputRef.current?.focus();
      return;
    }

    // Abort any previous in-flight request
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Preload ResultCard chunk in parallel with API fetch
    void import("./ResultCard");

    // Auto-detect profile handle vs media link
    const username = extractAccountUsername(cleanUrl);
    const effectiveType = detectInstagramToolType(cleanUrl, activeTool);

    setIsLoading(true);
    setError(null);
    setResultData(null);

    try {
      const response = await fetch("/api/v1/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          url: cleanUrl,
          type: effectiveType,
          username: username || undefined,
        }),
      });

      const resJson = await response.json();
      if (controller.signal.aborted) return;

      if (!response.ok || !resJson.success) {
        const errCode = resJson.error?.code as ExtractionErrorCode;

        let friendlyMessage = "We couldn't retrieve this Instagram media.";
        let friendlySuggestion: string | undefined = resJson.error?.suggestion || "Please check that the link is correct and try again.";

        if (errCode === "CONTENT_PRIVATE") {
          friendlyMessage = resJson.error?.message || "This account is private.";
          friendlySuggestion =
            resJson.error?.suggestion ||
            "Only a profile that Instagram marks as public can be downloaded.";
        } else if (errCode === "STORY_EXPIRED") {
          friendlyMessage = "This story has expired or is no longer available.";
          friendlySuggestion = "Instagram Stories are automatically removed 24 hours after publishing.";
        } else if (errCode === "INVALID_USERNAME") {
          friendlyMessage = "This Instagram account could not be found.";
          friendlySuggestion = "Please verify the spelling of the username or profile link.";
        } else if (errCode === "INVALID_URL") {
          friendlyMessage = "Please provide a valid Instagram URL.";
          friendlySuggestion = "Paste a Reel, post, story, or the new Instagram share link (instagram.com/share/...).";
        } else if (errCode === "RATE_LIMITED") {
          friendlyMessage = "Rate limit reached. Too many requests in a short period.";
          friendlySuggestion = "Please wait a moment before requesting another download.";
        } else if (resJson.error?.message) {
          friendlyMessage = resJson.error.message;
        }

        setError({
          code: errCode,
          message: friendlyMessage,
          suggestion: friendlySuggestion,
          storyUrl: resJson.type === "story" && /^https:\/\/www\.instagram\.com\/stories\/[a-z0-9_.]+\/(?:[0-9]+\/)?$/i.test(resJson.storyUrl)
            ? resJson.storyUrl : undefined,
        });
      } else {
        setResultData(resJson.data);
      }
    } catch (err: unknown) {
      if (controller.signal.aborted) return;
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError({
        message: "Unable to reach the media service.",
        suggestion: "Please check your network connection and try again.",
      });
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    }
  };

  const detectedUser = useMemo(() => extractAccountUsername(url), [url]);

  return (
    <div className="w-full max-w-[840px] mx-auto space-y-2.5 sm:space-y-3">
      {/* Tool Category Selector */}
      {showTabs && (
        <ToolTabs
          activeTab={activeTool}
          onSelectTab={handleSelectTab}
          className="transition-opacity"
        />
      )}

      {/* Downloader Dock Card */}
      <div className="glass-dock p-1.5 sm:p-2 transition-all relative">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">

          {/* Input Field Wrapper */}
          <div className="relative flex-1 flex items-center rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-subtle)] focus-within:border-[#e1306c] focus-within:bg-[var(--bg-surface)] focus-within:ring-3 focus-within:ring-[#e1306c]/15 transition-all">
            <div className="pl-3.5 pr-1 flex items-center pointer-events-none text-[#e1306c]/70">
              <Link2 className="w-4.5 h-4.5 stroke-[1.8]" />
            </div>

            <label htmlFor="insta-url-input" className="sr-only">
              Instagram link or username
            </label>
            <input
              ref={inputRef}
              id="insta-url-input"
              type="text"
              value={url}
              onChange={handleInputChange}
              placeholder={activeTool === "story" ? "Paste a Story link or @username" : activeTool === "profile" ? "Paste a profile link or @username" : placeholderText}
              disabled={isLoading}
              autoComplete="off"
              spellCheck="false"
              className="w-full h-11 sm:h-13 px-2 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm sm:text-base outline-none focus:outline-none focus-visible:outline-none"
            />

            {/* In-field Actions: Clear / Paste */}
            <div className="pr-2 flex items-center gap-1.5">
              {url ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear input"
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[#e1306c] hover:bg-[#e1306c]/10 flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-1.5 focus-visible:ring-[#e1306c]"
                >
                  <X className="w-4 h-4 stroke-[2]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePaste}
                  aria-label="Paste from clipboard"
                  className="h-8.5 px-2.5 sm:px-3 rounded-lg bg-[var(--bg-surface)] hover:bg-[#e1306c]/10 hover:border-[#e1306c]/30 text-[var(--text-secondary)] hover:text-[#e1306c] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-[var(--border-subtle)] shadow-2xs focus:outline-none focus-visible:ring-1.5 focus-visible:ring-[#e1306c]"
                >
                  <Clipboard className="w-3.5 h-3.5 stroke-[1.8] text-[#e1306c]" />
                  <span>Paste</span>
                </button>
              )}
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="h-11 sm:h-13 px-6 sm:px-8 rounded-xl btn-gradient-insta font-semibold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer btn-tactile shrink-0 disabled:opacity-50 select-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin stroke-[2]" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <ArrowDownToLine className="w-4.5 h-4.5 stroke-[2]" />
                <span>Download</span>
              </>
            )}
          </button>
        </form>

        {/* Live Detected Username Indicator */}
        {detectedUser && !resultData && !isLoading && (
          <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-1.5">
              <AtSign className="w-3.5 h-3.5 text-[#e1306c] shrink-0" />
              <span>Target username: <strong className="text-[var(--text-primary)] font-semibold">@{detectedUser}</strong></span>
            </div>
            <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">{activeTool === "story" ? "Find active Stories" : "View profile picture"}</span>
          </div>
        )}
      </div>

      <div className="text-center pt-2 text-xs sm:text-sm">
        <Link href="/instagram-archive-download#open-export" prefetch={false} className="underline underline-offset-4 font-medium">
          Open your Instagram archive ZIP
        </Link>
        <span className="text-[var(--text-muted)]"> · Save Stories and profile photos on this device</span>
      </div>

      {/* Loading Bar State */}
      {isLoading && <LoadingProgressBar />}

      {/* Error Message Card */}
      {error && !isLoading && (
        <div className="product-card p-4 sm:p-5 border-rose-200 dark:border-rose-900/40 bg-rose-50/60 dark:bg-rose-950/15 space-y-2 animate-in fade-in duration-150">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 stroke-[1.8]" />
            <div className="space-y-1 flex-1">
              <p className="text-sm sm:text-base font-semibold text-rose-900 dark:text-rose-200">
                {error.message}
              </p>
              {error.suggestion && (
                <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300/80 leading-relaxed">
                  {error.suggestion}
                </p>
              )}
              {error.storyUrl && (
                <a href={error.storyUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-block pt-2 text-sm font-semibold underline underline-offset-4">
                  Open Story on Instagram
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleSubmit()}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-rose-900/30 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800 hover:bg-rose-50 transition-colors cursor-pointer shrink-0 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Try again</span>
            </button>
          </div>
        </div>
      )}

      {/* Result Display */}
      {resultData && !isLoading && (
        <ResultCard
          key={`${resultData.id}_${resultData.media[0]?.directUrl || ""}`}
          data={resultData}
          onReset={handleClear}
        />
      )}
    </div>
  );
}

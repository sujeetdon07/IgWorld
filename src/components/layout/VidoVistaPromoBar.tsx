"use client";

import { useState, useEffect } from "react";
import { Play, X, ExternalLink } from "lucide-react";
import { VIDOVISTA_APP } from "@/lib/constants";

const DISMISS_STORAGE_KEY = "igworld_vidovista_bar_dismissed";

export function VidoVistaPromoBar() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_STORAGE_KEY) === "1") {
        queueMicrotask(() => setVisible(false));
      }
    } catch {
      // Ignore storage access errors in private/restricted browsers
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Non-fatal
    }
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="VidoVista - Video Player App announcement"
      className="relative z-50 w-full bg-gradient-to-r from-[#833ab4] via-[#e1306c] to-[#f77737] text-white text-xs"
    >
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center justify-center sm:justify-start gap-2 flex-1 min-w-0">
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider shrink-0">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>Android App</span>
          </span>
          <p className="truncate font-medium text-white">
            <strong className="font-bold">{VIDOVISTA_APP.name}</strong>
            <span className="hidden md:inline"> — {VIDOVISTA_APP.tagline}</span>
            <span className="md:hidden"> — Watch saved Reels offline</span>
          </p>
          <a
            href={VIDOVISTA_APP.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#d0255f] hover:bg-white/95 font-bold text-[11px] shadow-xs transition-transform active:scale-95 shrink-0"
          >
            <span>Get App</span>
            <ExternalLink className="w-3 h-3 stroke-[2.2]" />
          </a>
        </div>

        {/* Cut / Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close VidoVista banner"
          title="Close"
          className="w-6 h-6 rounded-md bg-black/20 hover:bg-black/35 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-3.5 h-3.5 stroke-[2.4]" />
        </button>
      </div>
    </div>
  );
}

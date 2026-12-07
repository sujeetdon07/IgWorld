"use client";

import { useState, useEffect } from "react";
import { Play, X, ExternalLink } from "lucide-react";
import { VIDORA_PLAYER_APP } from "@/lib/constants";

const DISMISS_STORAGE_KEY = "igworld_vidora_promo_dismissed";

export function VidoraPromoBar() {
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
      aria-label="Vidora Player app announcement"
      className="relative z-50 w-full bg-gradient-to-r from-[#833ab4] via-[#e1306c] to-[#f77737] text-white text-xs sm:text-sm"
    >
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-2.5 flex-1 min-w-0">
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider shrink-0">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>Android App</span>
          </span>
          <p className="truncate font-medium text-white">
            <strong className="font-bold">{VIDORA_PLAYER_APP.name}</strong>
            <span className="hidden md:inline"> — {VIDORA_PLAYER_APP.tagline}</span>
            <span className="md:hidden"> — Play saved Reels &amp; MP4s offline on Android</span>
          </p>
          <a
            href={VIDORA_PLAYER_APP.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#d0255f] hover:bg-white/95 font-bold text-[11px] sm:text-xs shadow-xs transition-transform active:scale-95 shrink-0"
          >
            <span>Get on Play Store</span>
            <ExternalLink className="w-3 h-3 stroke-[2.2]" />
          </a>
        </div>

        {/* Cut / Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close Vidora Player banner"
          title="Close"
          className="w-7 h-7 rounded-lg bg-black/15 hover:bg-black/30 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-4 h-4 stroke-[2.2]" />
        </button>
      </div>
    </div>
  );
}

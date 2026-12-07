"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { X, ExternalLink, Play } from "lucide-react";
import { VIDOVISTA_APP } from "@/lib/constants";

const POPUP_DISMISS_KEY = "igworld_vidovista_popup_dismissed_at";
const POPUP_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function VidoVistaPromoModal() {
  const [visible, setVisible] = useState(false);

  const handleDismiss = useCallback(() => {
    setVisible(false);
    try {
      localStorage.setItem(POPUP_DISMISS_KEY, Date.now().toString());
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    try {
      const dismissedAt = parseInt(localStorage.getItem(POPUP_DISMISS_KEY) || "0", 10);
      if (!dismissedAt || Date.now() - dismissedAt > POPUP_COOLDOWN_MS) {
        const timer = setTimeout(() => setVisible(true), 450);
        return () => clearTimeout(timer);
      }
    } catch {
      const timer = setTimeout(() => setVisible(true), 450);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, handleDismiss]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vidovista-popup-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-[520px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prominent Close / Cut Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close VidoVista promotional popup"
          title="Close"
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/65 hover:bg-black/90 text-white border border-white/25 flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-md"
        >
          <X className="w-4.5 h-4.5 stroke-[2.4]" />
        </button>

        {/* Promotional Image */}
        <a
          href={VIDOVISTA_APP.playStoreUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block group"
        >
          <Image
            src="/vidovista-promo.svg"
            alt={`${VIDOVISTA_APP.name} — Watch saved Reels and MP4 videos offline`}
            width={1200}
            height={720}
            unoptimized
            priority
            className="w-full h-auto block transition-transform duration-200 group-hover:scale-[1.01]"
          />
        </a>

        {/* Popup Details & Action Buttons */}
        <div className="p-4 sm:p-5 space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="space-y-1">
            <h2
              id="vidovista-popup-title"
              className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] tracking-tight"
            >
              {VIDOVISTA_APP.name}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {VIDOVISTA_APP.tagline} Install on Android to organize and watch your downloaded videos anytime.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
            <a
              href={VIDOVISTA_APP.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleDismiss}
              className="flex-1 px-4 py-2.5 rounded-xl btn-gradient-insta text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 select-none"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>Get on Google Play</span>
              <ExternalLink className="w-3.5 h-3.5 stroke-[2]" />
            </a>

            <button
              type="button"
              onClick={handleDismiss}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)] hover:bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Continue to Site
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, ExternalLink } from "lucide-react";
import { VIDORA_PLAYER_APP } from "@/lib/constants";

const CARD_DISMISS_KEY = "igworld_vidora_card_dismissed";

export function VidoraFlashCard() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(CARD_DISMISS_KEY) !== "1") {
        const timer = setTimeout(() => setVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(CARD_DISMISS_KEY, "1");
    } catch {
      // Non-fatal
    }
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Vidora Player companion app promotion"
      className="hidden md:block fixed bottom-5 right-5 z-40 w-[320px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden animate-in fade-in duration-200"
    >
      {/* Close / Cut Button */}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Close Vidora Player popup"
        title="Close"
        className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <X className="w-4 h-4 stroke-[2.2]" />
      </button>

      {/* Promo Visual */}
      <a
        href={VIDORA_PLAYER_APP.playStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block group"
      >
        <Image
          src="/vidora-promo.svg"
          alt="Vidora Player — Watch saved Reels and MP4s offline on Android"
          width={1200}
          height={720}
          unoptimized
          className="w-full h-auto block transition-transform duration-200 group-hover:scale-[1.02]"
        />
      </a>

      {/* Action Footer */}
      <div className="p-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[var(--text-primary)] truncate">
            {VIDORA_PLAYER_APP.name}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] truncate">
            Offline HD Player for Android
          </p>
        </div>
        <a
          href={VIDORA_PLAYER_APP.playStoreUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg btn-gradient-insta text-xs font-semibold flex items-center gap-1 shrink-0"
        >
          <span>Install</span>
          <ExternalLink className="w-3 h-3 stroke-[2]" />
        </a>
      </div>
    </aside>
  );
}

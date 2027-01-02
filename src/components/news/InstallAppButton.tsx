"use client";

import React, { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowHint((v) => !v);
    }
  };

  if (installed) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
        <Smartphone className="h-3.5 w-3.5" />
        <span>التطبيق مثبت على جهازك</span>
      </span>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-1.5 rounded bg-[#c90000] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#a30000]"
      >
        <Download className="h-3.5 w-3.5" />
        <span>تحميل تطبيق مصر 27</span>
      </button>
      {showHint && (
        <div className="absolute bottom-full left-0 z-30 mb-2 w-64 rounded-lg bg-[#222] p-3 text-[11px] leading-5 text-white shadow-xl">
          لتثبيت التطبيق على موبايلك:
          <br />• <strong>أندرويد (Chrome):</strong> القائمة ⋮ ← إضافة إلى الشاشة الرئيسية / تثبيت التطبيق.
          <br />• <strong>آيفون (Safari):</strong> زر المشاركة ↑ ← إضافة إلى الشاشة الرئيسية.
        </div>
      )}
    </div>
  );
}

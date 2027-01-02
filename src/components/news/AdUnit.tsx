"use client";

import React, { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdUnitProps {
  slot?: string;
  format?: "auto" | "horizontal" | "rectangle";
  fallback: React.ReactNode;
}

export default function AdUnit({
  slot,
  format = "auto",
  fallback,
}: AdUnitProps) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (client && slot) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // ignore adsbygoogle push errors before approval
      }
    }
  }, [client, slot]);

  if (!client || !slot) {
    return <>{fallback}</>;
  }

  return (
    <div className="my-2 overflow-hidden text-center">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}

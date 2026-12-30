"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, AlertTriangle } from "lucide-react";

export default function LocalStreamerLegacyPage() {
  return (
    <div className="flex h-screen flex-col bg-[#050507]">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0a0a0f] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-medium text-slate-300 transition hover:border-violet-500/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Stackify
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono-tech text-[11px] text-amber-300">
            <AlertTriangle className="h-3 w-3" />
            Legacy Mode · Discontinued
          </span>
        </div>

        <Link
          href="/streamix"
          className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 font-semibold text-white transition hover:bg-violet-500"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Switch to Streamix
        </Link>
      </div>

      <iframe
        src="/local-streamer/index.html"
        title="LocalStreamer Legacy"
        className="h-full w-full flex-1 border-0 bg-black"
      />
    </div>
  );
}

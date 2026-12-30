"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Film, Layers } from "lucide-react";

export function KomaNavbar() {
  const pathname = usePathname();
  const isReader = /^\/koma\/manga\/[^/]+\/[^/]+/.test(pathname);
  if (isReader) return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#050507]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-rose-500/40 hover:text-white"
          >
            <Layers className="h-3 w-3 text-rose-400" />
            Stackify
          </Link>

          <Link href="/koma" className="group flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-[0_0_20px_rgba(244,63,94,0.35)] transition-transform group-hover:scale-105">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-xl font-extrabold tracking-tight text-white">
              Ko<span className="text-rose-400">ma</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/streamix"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-violet-500/50 hover:text-white"
          >
            <Film className="h-3.5 w-3.5 text-violet-400" />
            <span>Streamix</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

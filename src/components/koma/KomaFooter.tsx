"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen } from "lucide-react";

export function KomaFooter() {
  const pathname = usePathname();
  const isReader = /^\/koma\/manga\/[^/]+\/[^/]+/.test(pathname);
  if (isReader) return null;

  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-[#07070b]/90">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <Link href="/koma" className="inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-rose-400" />
            <span className="font-display text-base font-extrabold text-white">
              Ko<span className="text-rose-400">ma</span>
            </span>
          </Link>
          <p className="text-xs text-slate-500">
            Part of Stackify · Powered by MangaHook &amp; MangaDex metadata.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-white transition">
            Stackify Hub
          </Link>
          <Link href="/streamix" className="hover:text-violet-300 transition">
            Streamix
          </Link>
          <Link href="/tos" className="hover:text-rose-300 transition">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-rose-300 transition">
            Privacy
          </Link>
          <Link href="/security" className="hover:text-rose-300 transition">
            Security
          </Link>
          <Link href="/rules" className="hover:text-rose-300 transition">
            Rules
          </Link>
          <Link href="/dmca" className="hover:text-rose-300 transition">
            DMCA
          </Link>
        </nav>
      </div>
    </footer>
  );
}

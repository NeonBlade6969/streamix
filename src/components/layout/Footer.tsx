"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStreamixStore } from "@/store/useStreamixStore";
import { StreamixLogoMark } from "@/components/ui/BrandIcons";

export function Footer() {
  const pathname = usePathname();
  const viewingMode = useStreamixStore((s) => s.preferences.viewingMode);

  if (pathname.startsWith("/streamix/watch") && (viewingMode === "zen" || viewingMode === "theater")) {
    return null;
  }

  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-[#07070b]/90">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="space-y-3">
          <Link href="/streamix" className="inline-flex items-center gap-2.5">
            <StreamixLogoMark className="h-6 w-auto" />
          </Link>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            Streamix (part of Stackify) unifies 10 multi-source playback engines, MAL anime mapping,
            live sports routing, and serverless WebRTC Watch Together rooms.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-4">
          <div className="space-y-2">
            <p className="font-display font-semibold text-white">Explore</p>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/streamix/movies" className="hover:text-violet-300">
                  Movies
                </Link>
              </li>
              <li>
                <Link href="/streamix/tv" className="hover:text-violet-300">
                  TV Shows
                </Link>
              </li>
              <li>
                <Link href="/streamix/anime" className="hover:text-violet-300">
                  Anime Hub
                </Link>
              </li>
              <li>
                <Link href="/streamix/live" className="hover:text-violet-300">
                  Live &amp; Sports
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-display font-semibold text-white">Stackify</p>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/" className="hover:text-violet-300">
                  Stackify Hub
                </Link>
              </li>
              <li>
                <Link href="/koma" className="hover:text-violet-300">
                  Koma Manga
                </Link>
              </li>
              <li>
                <Link href="/streamix/discover" className="hover:text-violet-300">
                  Discover
                </Link>
              </li>
              <li>
                <Link href="/streamix/library" className="hover:text-violet-300">
                  Library
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-display font-semibold text-white">Legal &amp; Rules</p>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/tos" className="hover:text-violet-300">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-violet-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-violet-300">
                  Security Policy
                </Link>
              </li>
              <li>
                <Link href="/rules" className="hover:text-violet-300">
                  Community Rules
                </Link>
              </li>
              <li>
                <Link href="/dmca" className="hover:text-violet-300">
                  DMCA
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 col-span-2 sm:col-span-1">
            <p className="font-display font-semibold text-white">Platform</p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Metadata powered by TMDB &amp; AniList. Streamix does not host media files on
              its own servers.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

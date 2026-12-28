"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStreamixStore } from "@/store/useStreamixStore";

export function Footer() {
  const pathname = usePathname();
  const viewingMode = useStreamixStore((s) => s.preferences.viewingMode);

  if (pathname.startsWith("/watch") && (viewingMode === "zen" || viewingMode === "theater")) {
    return null;
  }

  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-[#07070b]/90">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/brand/streamix-logo.png"
              alt="Streamix"
              className="h-6 w-auto object-contain"
            />
          </Link>
          <p className="max-w-md text-xs leading-relaxed text-slate-400">
            Streamix unifies 10 multi-source playback engines, MAL anime mapping,
            live sports routing, and serverless WebRTC Watch Together rooms in an
            OLED obsidian interface.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
          <div className="space-y-2">
            <p className="font-display font-semibold text-white">Explore</p>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/movies" className="hover:text-violet-300">
                  Movies
                </Link>
              </li>
              <li>
                <Link href="/tv" className="hover:text-violet-300">
                  TV Shows
                </Link>
              </li>
              <li>
                <Link href="/anime" className="hover:text-violet-300">
                  Anime Hub
                </Link>
              </li>
              <li>
                <Link href="/live" className="hover:text-violet-300">
                  Live & Sports
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-display font-semibold text-white">Discovery</p>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/discover" className="hover:text-violet-300">
                  Advanced Discover
                </Link>
              </li>
              <li>
                <Link href="/library" className="hover:text-violet-300">
                  Personal Library
                </Link>
              </li>
              <li>
                <Link href="/discover?sort=vote_average.desc" className="hover:text-violet-300">
                  Top Rated
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 col-span-2 sm:col-span-1">
            <p className="font-display font-semibold text-white">Platform</p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Metadata powered by TMDB & AniList. Streamix does not host media files on
              its own servers.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

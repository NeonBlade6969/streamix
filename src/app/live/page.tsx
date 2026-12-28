"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Radio, Play, Tv, Trophy, CalendarClock, ArrowRight } from "lucide-react";
import { LIVE_CHANNELS } from "@/lib/live-channels";
import { cn } from "@/lib/utils";

export default function LiveHubPage() {
  const router = useRouter();
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | "canal" | "jogo" | "evento"
  >("all");
  const [customCategory, setCustomCategory] = useState<"canal" | "jogo" | "evento">(
    "canal"
  );
  const [customSlug, setCustomSlug] = useState("");
  const [customFonte, setCustomFonte] = useState("");

  const filtered = useMemo(() => {
    if (categoryFilter === "all") return LIVE_CHANNELS;
    return LIVE_CHANNELS.filter((c) => c.category === categoryFilter);
  }, [categoryFilter]);

  const handleCustomLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = customSlug.trim().toLowerCase().replace(/\s+/g, "-");
    if (!slug) return;
    const params = new URLSearchParams({ cat: customCategory });
    if (customFonte.trim()) params.set("fonte", customFonte.trim());
    router.push(`/watch/live/${encodeURIComponent(slug)}?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="surface-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="violet-bloom pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-rose-200">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              STREAMBETTER LIVE ENGINE
            </div>
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Live TV & Sports Hub
            </h1>
            <p className="max-w-2xl text-sm text-slate-300">
              Broadcast channels, live football fixtures, and championship events powered
              by StreamBetter with automatic 451 mirror recovery and P2P Watch Together.
            </p>
          </div>

          {/* Direct Slug Launcher */}
          <form
            onSubmit={handleCustomLaunch}
            className="w-full max-w-md space-y-2.5 rounded-2xl border border-white/10 bg-black/55 p-4"
          >
            <p className="text-xs font-semibold text-white">
              Custom Channel / Match Launcher
            </p>
            <div className="flex gap-2">
              <select
                value={customCategory}
                onChange={(e) =>
                  setCustomCategory(e.target.value as "canal" | "jogo" | "evento")
                }
                className="rounded-xl border border-white/10 bg-[#0C0C12] px-2.5 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="canal">/canal/</option>
                <option value="jogo">/jogo/</option>
                <option value="evento">/evento/</option>
              </select>
              <input
                type="text"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                placeholder="channel-or-match-slug"
                className="font-mono-tech flex-1 rounded-xl border border-white/10 bg-[#0C0C12] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customFonte}
                onChange={(e) => setCustomFonte(e.target.value)}
                placeholder="Optional ?fonte=source-slug"
                className="font-mono-tech flex-1 rounded-xl border border-white/10 bg-[#0C0C12] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
              >
                Tune In
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: "All Feeds", icon: Radio },
          { id: "canal", label: "Live Channels", icon: Tv },
          { id: "jogo", label: "Matches", icon: Trophy },
          { id: "evento", label: "Special Events", icon: CalendarClock },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = categoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setCategoryFilter(tab.id as "all" | "canal" | "jogo" | "evento")
              }
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                active
                  ? "border-transparent text-white"
                  : "border-white/10 bg-[#0C0C12] text-slate-400 hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId="live-cat-pill"
                  transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                  className="absolute inset-0 rounded-full border border-violet-500 bg-violet-600/25 will-change-transform"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Live Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((channel) => {
          const href = `/watch/live/${encodeURIComponent(channel.slug)}?cat=${channel.category}`;
          return (
            <Link
              key={`${channel.category}-${channel.slug}`}
              href={href}
              className="surface-card group flex flex-col justify-between rounded-2xl p-5 transition hover:border-violet-500/60 hover:bg-[#11111a]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech rounded-md border border-white/10 bg-black/50 px-2 py-0.5 text-[10px] uppercase tracking-wider text-violet-200">
                    /{channel.category}/{channel.slug}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase",
                      channel.status === "live"
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/35"
                        : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        channel.status === "live"
                          ? "bg-rose-400 animate-pulse"
                          : "bg-amber-400"
                      )}
                    />
                    {channel.status}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-violet-400">
                    {channel.league}
                  </p>
                  <h2 className="font-display mt-0.5 text-lg font-bold text-white group-hover:text-violet-300">
                    {channel.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">{channel.subtitle}</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3.5 text-xs">
                <span className="text-slate-400">StreamBetter Direct</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-violet-300 group-hover:text-white">
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Watch Stream
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

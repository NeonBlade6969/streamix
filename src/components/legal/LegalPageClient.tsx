"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileText,
  Lock,
  ShieldCheck,
  Scale,
  Gavel,
  ArrowLeft,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedText, ScrollProgressBar } from "@/components/ui/MotionPrimitives";

export type LegalTabId = "tos" | "privacy" | "security" | "rules" | "dmca";

const TABS: Array<{
  id: LegalTabId;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  updated: string;
}> = [
  {
    id: "tos",
    label: "Terms of Service",
    href: "/tos",
    icon: FileText,
    updated: "December 30, 2026",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    href: "/privacy",
    icon: Lock,
    updated: "December 30, 2026",
  },
  {
    id: "security",
    label: "Security Policy",
    href: "/security",
    icon: ShieldCheck,
    updated: "December 30, 2026",
  },
  {
    id: "rules",
    label: "Community Rules",
    href: "/rules",
    icon: Scale,
    updated: "December 30, 2026",
  },
  {
    id: "dmca",
    label: "DMCA & Copyright",
    href: "/dmca",
    icon: Gavel,
    updated: "December 30, 2026",
  },
];

export function LegalPageClient({ initialTab = "tos" }: { initialTab?: LegalTabId }) {
  const [activeTab, setActiveTab] = useState<LegalTabId>(initialTab);
  const currentMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100">
      <ScrollProgressBar />
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-violet-500/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Stackify
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-display text-sm font-bold text-white">
              <Layers className="h-4 w-4 text-violet-400" />
              Legal &amp; Governance
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Link
              href="/streamix"
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-slate-300 transition hover:border-violet-500/50 hover:text-white"
            >
              Streamix
            </Link>
            <Link
              href="/koma"
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-white"
            >
              Koma
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Tab Bar */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-transparent text-white"
                    : "border-white/10 bg-[#0B0B12] text-slate-400 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="legal-tab-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                    className="absolute inset-0 rounded-full border border-violet-500/60 bg-violet-600/25 shadow-[0_0_20px_rgba(124,58,237,0.28)]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 text-violet-300" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Policy Body */}
        <motion.article
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card space-y-6 rounded-3xl p-6 sm:p-10"
        >
          <div className="border-b border-white/[0.08] pb-5">
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-violet-300">
              Effective {currentMeta.updated}
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-extrabold text-white">
              <AnimatedText text={currentMeta.label} />
            </h1>
          </div>

          {activeTab === "tos" && (
            <div className="max-w-prose space-y-5 text-sm leading-relaxed text-slate-300">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  1. Acceptance of Terms
                </h2>
                <p>
                  By accessing Stackify, Streamix, Koma, or any legacy tools under the
                  Stackify platform, you agree to comply with these Terms of Service and
                  all applicable local, national, and international laws.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  2. Indexer &amp; Non-Hosting Architecture
                </h2>
                <p>
                  Stackify operates strictly as a client-side discovery interface and
                  metadata aggregator. Media metadata is retrieved from third-party APIs
                  including TMDB, AniList, MangaHook, and MangaDex. Stackify does not
                  host, store, transcode, or distribute video or manga image files on its
                  own servers.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  3. Acceptable Use &amp; Watch Together
                </h2>
                <p>
                  You agree not to abuse API routes, attempt denial-of-service attacks,
                  scrape automated bulk payloads, or transmit abusive content inside
                  WebRTC Watch Together rooms.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  4. Disclaimer &amp; Limitation of Liability
                </h2>
                <p>
                  Stackify is provided &ldquo;as is&rdquo; without warranties of any
                  kind. Third-party embed providers and upstream manga mirrors operate
                  independently and may change availability at any time. Legacy tools
                  such as LocalStreamer are explicitly marked discontinued.
                </p>
              </section>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="max-w-prose space-y-5 text-sm leading-relaxed text-slate-300">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  1. Zero Server-Side Account Tracking
                </h2>
                <p>
                  Stackify does not require account registration, email collection, or
                  server-side user databases. We do not sell, rent, or profile your
                  viewing or reading activity.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  2. Local Browser Storage
                </h2>
                <p>
                  Your Watchlist, Favorites, Watch History, Custom Collections,
                  Interface Preferences, Profiles, and Koma Reading Progress are stored
                  exclusively on your device using browser <code>localStorage</code>. You
                  can export or erase this data at any time from your Library or browser
                  settings.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  3. P2P Watch Together &amp; Third-Party Requests
                </h2>
                <p>
                  Watch Together rooms use peer-to-peer WebRTC DataChannels via PeerJS to
                  sync playback state and room messages directly between participants.
                  External metadata requests and embedded players are subject to their
                  respective providers&apos; privacy policies.
                </p>
              </section>
            </div>
          )}

          {activeTab === "security" && (
            <div className="max-w-prose space-y-5 text-sm leading-relaxed text-slate-300">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  1. Transport &amp; Proxy Hardening
                </h2>
                <ul className="space-y-2">
                  {[
                    "All production traffic is served over HTTPS/TLS with HSTS enabled.",
                    "The Koma image proxy validates protocols and blocks private/loopback IP ranges to prevent SSRF.",
                    "No user passwords, payment data, or private tokens are stored in client storage.",
                    "Safe / Kids filter mode restricts adult metadata across TMDB and MangaDex queries.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  2. Third-Party Embed Isolation
                </h2>
                <p>
                  External stream embeds render inside isolated frames. Users are
                  advised never to enter personal credentials or download unsolicited
                  files from third-party player overlays.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  3. Responsible Disclosure
                </h2>
                <p>
                  If you discover a security vulnerability in Stackify, please open a
                  private security advisory or issue on the project&apos;s GitHub
                  repository with reproduction steps and avoid public exploitation.
                </p>
              </section>
            </div>
          )}

          {activeTab === "rules" && (
            <div className="max-w-prose space-y-5 text-sm leading-relaxed text-slate-300">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  Stackify Community Rules
                </h2>
                <ul className="space-y-2.5">
                  {[
                    "Respect Watch Together participants: no harassment, hate speech, doxxing, or NSFW spam in shared rooms.",
                    "Keep room codes private to invited friends if hosting private watch parties.",
                    "Use Safe / Kids Mode when sharing devices or profiles with younger viewers.",
                    "Do not hammer API endpoints with automated scrapers or bots.",
                    "Report broken providers or dead manga sources rather than bypassing rate limits.",
                  ].map((rule, idx) => (
                    <li
                      key={rule}
                      className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-black/35 p-3.5"
                    >
                      <span className="font-mono-tech flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600/25 text-xs font-bold text-violet-300">
                        {idx + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          {activeTab === "dmca" && (
            <div className="max-w-prose space-y-5 text-sm leading-relaxed text-slate-300">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-bold text-white">
                  DMCA &amp; Copyright Compliance
                </h2>
                <p>
                  Stackify respects intellectual property rights. Neither Stackify,
                  Streamix, nor Koma hosts, uploads, or stores any copyrighted video or
                  manga media files on Stackify infrastructure. All streams and chapter
                  pages are dynamically referenced from external, publicly accessible
                  third-party APIs and embed hosts.
                </p>
                <p>
                  Because content is not stored on our servers, permanent removal must
                  be directed to the respective upstream hosting provider. However, if
                  you are a copyright owner and wish to request removal of specific
                  index references or metadata links from this interface, please submit
                  a written notice detailing the exact URL and proof of ownership via
                  our GitHub repository.
                </p>
              </section>
            </div>
          )}
        </motion.article>
      </main>
    </div>
  );
}
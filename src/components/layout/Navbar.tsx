"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  BarChart3,
  Keyboard,
  ShieldCheck,
  Sparkles,
  LayoutGrid,
  Rows3,
  Users,
  X,
  Menu,
  Film,
  Tv,
  Radio,
  Compass,
  Bookmark,
  Home,
  Layers,
  ChevronDown,
  UserCheck,
  UserPlus,
  Shield,
} from "lucide-react";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { cn, generateRoomCode } from "@/lib/utils";
import { StreamixIconMark, StreamixLogoMark } from "@/components/ui/BrandIcons";
import { ProfileAvatarBadge } from "./ProfileModal";

const PRIMARY_NAV_ITEMS = [
  { href: "/streamix", label: "Home", icon: Home },
  { href: "/streamix/movies", label: "Movies", icon: Film },
  { href: "/streamix/tv", label: "TV", icon: Tv },
  { href: "/streamix/anime", label: "Anime", icon: Sparkles },
  { href: "/streamix/discover", label: "Discover", icon: Compass },
  { href: "/streamix/library", label: "Library", icon: Bookmark },
];

const NAV_ITEMS = [
  ...PRIMARY_NAV_ITEMS,
  { href: "/streamix/networks", label: "Networks", icon: Layers },
  { href: "/streamix/live", label: "Live & Sports", icon: Radio },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setSearchOpen, setShortcutsOpen, setInsightsOpen, setProfilesOpen, pushToast } =
    useUiStore();
  const { preferences, updatePreferences, profiles, activeProfileId, switchProfile } =
    useStreamixStore();
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [partyModalOpen, setPartyModalOpen] = useState(false);

  const isZenMode = preferences.viewingMode === "zen" && pathname.startsWith("/streamix/watch");
  if (isZenMode) return null;

  const isTheaterMode =
    preferences.viewingMode === "theater" && pathname.startsWith("/streamix/watch");

  const handleJoinParty = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    setPartyModalOpen(false);
    setJoinCode("");
    pushToast({
      title: "Joining Watch Together Room",
      description: `Connecting to room ${cleaned} via WebRTC.`,
      variant: "info",
    });
    router.push(`/streamix/watch/movie/550?room=${encodeURIComponent(cleaned)}`);
  };

  const handleCreateQuickRoom = () => {
    const code = generateRoomCode();
    setPartyModalOpen(false);
    pushToast({
      title: "Watch Together Room Ready",
      description: `Created room ${code}. Pick any title or start immediately.`,
      variant: "success",
    });
    router.push(`/streamix/watch/movie/550?room=${encodeURIComponent(code)}`);
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-opacity duration-300",
          isTheaterMode ? "opacity-15 hover:opacity-100" : "opacity-100"
        )}
      >
        <div className="border-b border-white/[0.08] bg-[#050507]/95 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
            {/* Brand Mark + Stackify Switcher */}
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/"
                title="Back to Stackify Hub"
                className="hidden xl:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-violet-500/40 hover:text-white whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                Stackify
              </Link>
              <Link href="/streamix" className="group flex items-center gap-2.5 shrink-0">
                <span className="hidden transition-transform duration-200 group-hover:scale-[1.03] sm:block">
                  <StreamixLogoMark className="h-7 w-auto" />
                </span>
                <span className="sm:hidden">
                  <StreamixIconMark className="h-8 w-8" />
                </span>
              </Link>

              {/* Desktop Mode Switcher (responsive, zero overlap at 1024px+) */}
              <nav className="hidden lg:flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/streamix"
                      ? pathname === "/streamix"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative flex shrink-0 items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                        isActive ? "text-white" : "text-slate-400 hover:text-slate-200"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: "spring", stiffness: 520, damping: 36, mass: 0.7 }}
                          className="absolute inset-0 rounded-full bg-violet-600/25 border border-violet-500/40 shadow-[0_0_20px_rgba(124,58,237,0.35)] will-change-transform"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/streamix/networks"
                  className={cn(
                    "relative flex shrink-0 items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                    pathname.startsWith("/streamix/networks") || pathname.startsWith("/streamix/live")
                      ? "text-white bg-white/[0.08]"
                      : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden xl:inline">Networks &amp; Live</span>
                  <span className="xl:hidden">Hubs</span>
                </Link>
              </nav>
            </div>

            {/* Right Controls */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 transition hover:border-violet-500/50 hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden xl:inline-flex items-center rounded border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-400 whitespace-nowrap">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setPartyModalOpen(true)}
                className="hidden sm:flex shrink-0 items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-600/15 px-3 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-600/30 hover:text-white whitespace-nowrap"
              >
                <Users className="h-3.5 w-3.5 shrink-0 text-violet-300" />
                <span>Party</span>
              </button>

              <button
                type="button"
                onClick={() => setInsightsOpen(true)}
                aria-label="Watch Insights"
                title="Watch Insights & Backup"
                className="hidden xl:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-slate-300 transition hover:border-violet-500/50 hover:text-white"
              >
                <BarChart3 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setShortcutsOpen(true)}
                aria-label="Keyboard Shortcuts"
                title="Keyboard Shortcuts (?)"
                className="hidden xl:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-slate-300 transition hover:border-violet-500/50 hover:text-white"
              >
                <Keyboard className="h-4 w-4" />
              </button>

              {/* Interface Mode Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSettingsOpen((prev) => !prev)}
                  aria-label="Interface Modes"
                  title="Interface & Display Modes"
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border transition",
                    settingsOpen
                      ? "border-violet-500 bg-violet-600/25 text-white"
                      : "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-violet-500/50 hover:text-white"
                  )}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </button>

                <AnimatePresence>
                  {settingsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="glass-panel absolute right-0 mt-2 w-72 rounded-2xl p-4 shadow-2xl shadow-black/80"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-display text-sm font-semibold text-white">
                          Interface Modes
                        </span>
                        <button
                          type="button"
                          onClick={() => setSettingsOpen(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="space-y-3.5 text-xs">
                        <div>
                          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Canvas Theme
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => updatePreferences({ themeMode: "oled" })}
                              className={cn(
                                "rounded-lg border px-2.5 py-2 text-left transition",
                                preferences.themeMode === "oled"
                                  ? "border-violet-500 bg-violet-600/20 text-white"
                                  : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                              )}
                            >
                              OLED Black
                            </button>
                            <button
                              type="button"
                              onClick={() => updatePreferences({ themeMode: "midnight" })}
                              className={cn(
                                "rounded-lg border px-2.5 py-2 text-left transition",
                                preferences.themeMode === "midnight"
                                  ? "border-violet-500 bg-violet-600/20 text-white"
                                  : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                              )}
                            >
                              Midnight Violet
                            </button>
                          </div>
                        </div>

                        <div>
                          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Grid Density
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => updatePreferences({ gridDensity: "comfortable" })}
                              className={cn(
                                "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 transition",
                                preferences.gridDensity === "comfortable"
                                  ? "border-violet-500 bg-violet-600/20 text-white"
                                  : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                              )}
                            >
                              <LayoutGrid className="h-3.5 w-3.5" />
                              Comfortable
                            </button>
                            <button
                              type="button"
                              onClick={() => updatePreferences({ gridDensity: "compact" })}
                              className={cn(
                                "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 transition",
                                preferences.gridDensity === "compact"
                                  ? "border-violet-500 bg-violet-600/20 text-white"
                                  : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                              )}
                            >
                              <Rows3 className="h-3.5 w-3.5" />
                              Compact
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-violet-400" />
                            <div>
                              <p className="font-medium text-white">Safe / Kids Filter</p>
                              <p className="text-[10px] text-slate-400">
                                Hide adult TMDB results
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={preferences.safeMode}
                            onClick={() =>
                              updatePreferences({ safeMode: !preferences.safeMode })
                            }
                            className={cn(
                              "relative h-5 w-9 rounded-full transition-colors",
                              preferences.safeMode ? "bg-violet-600" : "bg-white/15"
                            )}
                          >
                            <span
                              className={cn(
                                "block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform",
                                preferences.safeMode ? "translate-x-4" : "translate-x-0.5"
                              )}
                            />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Active Profile Switcher */}
              {activeProfile && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((prev) => !prev);
                      setSettingsOpen(false);
                    }}
                    aria-label="Switch User Profile"
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2 text-xs font-medium transition",
                      profileMenuOpen
                        ? "border-violet-500 bg-violet-600/25 text-white"
                        : "border-white/[0.08] bg-white/[0.03] text-slate-200 hover:border-violet-500/50 hover:text-white"
                    )}
                  >
                    <ProfileAvatarBadge
                      icon={activeProfile.avatarIcon}
                      color={activeProfile.avatarColor}
                      size="sm"
                    />
                    <span className="hidden xl:inline max-w-[80px] truncate">
                      {activeProfile.name}
                    </span>
                    <motion.span
                      animate={{ rotate: profileMenuOpen ? 180 : 0 }}
                      transition={{ type: "spring", stiffness: 450, damping: 30 }}
                      className="inline-flex"
                    >
                      <ChevronDown className="h-3 w-3 text-slate-400" />
                    </motion.span>
                  </button>

                  <AnimatePresence>
                    {profileMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="glass-panel absolute right-0 mt-2 w-64 rounded-2xl p-3 shadow-2xl shadow-black/80"
                      >
                        <div className="mb-2 flex items-center justify-between px-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Switch Profile
                          </span>
                          <button
                            type="button"
                            onClick={() => setProfileMenuOpen(false)}
                            className="text-slate-400 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1">
                          {profiles.map((p) => {
                            const isCurrent = p.id === activeProfile.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  switchProfile(p.id);
                                  setProfileMenuOpen(false);
                                  pushToast({
                                    title: `Switched to ${p.name}`,
                                    description: p.isKids
                                      ? "Kids Safe filter active for this profile."
                                      : "Loaded profile library & continue watching.",
                                    variant: "info",
                                  });
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition",
                                  isCurrent
                                    ? "bg-violet-600/25 border border-violet-500/40 text-white"
                                    : "border border-transparent text-slate-300 hover:bg-white/[0.05] hover:text-white"
                                )}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <ProfileAvatarBadge
                                    icon={p.avatarIcon}
                                    color={p.avatarColor}
                                    size="sm"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold">{p.name}</p>
                                    <p className="text-[10px] text-slate-400">
                                      {p.isKids ? "Kids Safe" : "Standard"}
                                    </p>
                                  </div>
                                </div>
                                {isCurrent ? (
                                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-violet-300" />
                                ) : p.isKids ? (
                                  <Shield className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                ) : null}
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-2.5 border-t border-white/[0.07] pt-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              setProfilesOpen(true);
                            }}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-violet-500/50 hover:bg-violet-600/20 hover:text-white"
                          >
                            <UserPlus className="h-3.5 w-3.5 text-violet-300" />
                            Manage & Add Profiles
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-slate-300 lg:hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {mobileMenuOpen ? (
                    <motion.span
                      key="close"
                      initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex"
                    >
                      <X className="h-4 w-4" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="menu"
                      initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex"
                    >
                      <Menu className="h-4 w-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-white/[0.07] lg:hidden"
              >
                <div className="grid grid-cols-2 gap-2 p-4">
                  {NAV_ITEMS.map((item) => {
                    const isActive =
                      item.href === "/streamix"
                        ? pathname === "/streamix"
                        : pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium",
                          isActive
                            ? "border-violet-500/50 bg-violet-600/20 text-white"
                            : "border-white/[0.07] bg-white/[0.02] text-slate-300"
                        )}
                      >
                        <Icon className="h-4 w-4 text-violet-400" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setProfilesOpen(true);
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-slate-200"
                  >
                    <UserCheck className="h-4 w-4 text-violet-400" />
                    Profiles
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setPartyModalOpen(true);
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-600/20 px-3 py-2.5 text-xs font-semibold text-violet-100"
                  >
                    <Users className="h-4 w-4" />
                    Watch Party
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Watch Together Quick Modal */}
      <AnimatePresence>
        {partyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            onClick={() => setPartyModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-300">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Watch Together P2P
                    </h3>
                    <p className="text-xs text-slate-400">
                      Serverless WebRTC DataChannel sync
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPartyModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleJoinParty} className="space-y-3">
                <label className="block text-xs font-medium text-slate-300">
                  Join Existing Room Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="SMX-49K2"
                    className="font-mono-tech flex-1 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm uppercase tracking-wider text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500"
                  >
                    Join
                  </button>
                </div>
              </form>

              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[11px] uppercase tracking-wider text-slate-500">
                  Or start new
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <button
                type="button"
                onClick={handleCreateQuickRoom}
                className="w-full rounded-xl border border-violet-500/40 bg-violet-600/15 py-2.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-600/30"
              >
                Host New Party Room
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
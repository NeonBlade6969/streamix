"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig, motion } from "framer-motion";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CommandSearchModal } from "./CommandSearchModal";
import { ShortcutsModal } from "./ShortcutsModal";
import { WatchInsightsDrawer } from "./WatchInsightsDrawer";
import { ProfileModal } from "./ProfileModal";
import { ToastContainer } from "./ToastContainer";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 30,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  const pathname = usePathname();
  const themeMode = useStreamixStore((s) => s.preferences.themeMode);
  const { setSearchOpen, setShortcutsOpen, setInsightsOpen, setProfilesOpen } = useUiStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeMode);
  }, [themeMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if (isTyping) return;

      if (e.key === "/") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setShortcutsOpen(false);
        setInsightsOpen(false);
        setProfilesOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setSearchOpen, setShortcutsOpen, setInsightsOpen, setProfilesOpen]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="will-change-[transform,opacity]"
            >
              {children}
            </motion.div>
          </main>
          <Footer />
        </div>
        <CommandSearchModal />
        <ShortcutsModal />
        <WatchInsightsDrawer />
        <ProfileModal />
        <ToastContainer />
      </MotionConfig>
    </QueryClientProvider>
  );
}

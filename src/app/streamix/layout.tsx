import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CommandSearchModal } from "@/components/layout/CommandSearchModal";
import { ShortcutsModal } from "@/components/layout/ShortcutsModal";
import { WatchInsightsDrawer } from "@/components/layout/WatchInsightsDrawer";
import { ProfileModal } from "@/components/layout/ProfileModal";

export default function StreamixLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <CommandSearchModal />
      <ShortcutsModal />
      <WatchInsightsDrawer />
      <ProfileModal />
    </div>
  );
}

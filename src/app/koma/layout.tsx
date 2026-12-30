import React from "react";
import { KomaNavbar } from "@/components/koma/KomaNavbar";

export default function KomaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#050507]">
      <KomaNavbar />
      <div className="flex-1">{children}</div>
    </div>
  );
}

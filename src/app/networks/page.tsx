import React, { Suspense } from "react";
import type { Metadata } from "next";
import { NetworksHubClient } from "@/components/hubs/NetworksHubClient";

export const metadata: Metadata = {
  title: "Streaming Networks | Streamix",
  description:
    "Browse exclusive TV series and movies by streaming platform: Netflix, Hulu, Apple TV+, Prime Video, Disney+, Max, Crunchyroll, and Paramount+.",
};

export default function NetworksPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-56 animate-pulse rounded-3xl bg-white/[0.04]" />
        </div>
      }
    >
      <NetworksHubClient />
    </Suspense>
  );
}

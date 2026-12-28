"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function HeroSkeleton() {
  return (
    <div className="relative h-[68vh] min-h-[480px] w-full overflow-hidden rounded-b-3xl border-b border-white/[0.06] bg-[#08080d]">
      <div className="skeleton-shimmer absolute inset-0 opacity-60" />
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 pb-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-4">
          <div className="skeleton-shimmer h-6 w-40 rounded-full" />
          <div className="skeleton-shimmer h-12 w-3/4 rounded-xl" />
          <div className="skeleton-shimmer h-4 w-full rounded-lg" />
          <div className="skeleton-shimmer h-4 w-4/5 rounded-lg" />
          <div className="flex gap-3 pt-2">
            <div className="skeleton-shimmer h-11 w-36 rounded-xl" />
            <div className="skeleton-shimmer h-11 w-40 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PosterCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "shrink-0 space-y-2.5",
        compact ? "w-36 sm:w-40" : "w-44 sm:w-48"
      )}
    >
      <div className="skeleton-shimmer aspect-[2/3] w-full rounded-2xl border border-white/[0.06]" />
      <div className="space-y-1.5 px-0.5">
        <div className="skeleton-shimmer h-3.5 w-4/5 rounded" />
        <div className="skeleton-shimmer h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function RailSkeleton({ count = 7 }: { count?: number }) {
  return (
    <div className="space-y-4">
      <div className="skeleton-shimmer h-6 w-48 rounded-lg" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <PosterCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function EpisodeListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-[#0C0C12] p-3 sm:flex-row"
        >
          <div className="skeleton-shimmer aspect-video w-full rounded-xl sm:w-48 shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="skeleton-shimmer h-4 w-1/3 rounded" />
            <div className="skeleton-shimmer h-3 w-full rounded" />
            <div className="skeleton-shimmer h-3 w-2/3 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

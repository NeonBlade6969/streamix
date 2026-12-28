"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { TmdbMediaItem } from "@/types/media";
import { MediaCard } from "./MediaCard";
import { RankNumeralSvg } from "@/components/ui/BrandIcons";
import { RailSkeleton } from "./Skeletons";

interface MediaRailProps {
  title: string;
  subtitle?: string;
  items: TmdbMediaItem[];
  forcedType?: "movie" | "tv" | "anime";
  showRank?: boolean;
  viewAllHref?: string;
  isLoading?: boolean;
}

export function MediaRail({
  title,
  subtitle,
  items,
  forcedType,
  showRank = false,
  viewAllHref,
  isLoading = false,
}: MediaRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (isLoading) {
    return <RailSkeleton />;
  }

  if (!items || items.length === 0) return null;

  const scrollBy = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = Math.round(el.clientWidth * 0.78);
    el.scrollBy({
      left: dir === "left" ? -offset : offset,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative space-y-3.5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-violet-300 transition hover:text-violet-200"
            >
              <span>Explore</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => scrollBy("left")}
            aria-label={`Scroll ${title} left`}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#0C0C12] text-slate-300 transition hover:border-violet-500/50 hover:text-white sm:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy("right")}
            aria-label={`Scroll ${title} right`}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#0C0C12] text-slate-300 transition hover:border-violet-500/50 hover:text-white sm:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-4 overflow-x-auto pb-2 pt-1"
      >
        {(showRank ? items.slice(0, 10) : items).map((item, idx) =>
          showRank ? (
            <div
              key={`${item.id}-${idx}`}
              className="flex shrink-0 items-end gap-0.5"
            >
              <RankNumeralSvg rank={idx + 1} />
              <MediaCard item={item} forcedType={forcedType} />
            </div>
          ) : (
            <MediaCard
              key={`${item.id}-${idx}`}
              item={item}
              forcedType={forcedType}
            />
          )
        )}
      </div>
    </section>
  );
}

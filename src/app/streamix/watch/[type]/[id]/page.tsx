import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { WatchPageClient } from "@/components/player/WatchPageClient";
import { HeroSkeleton } from "@/components/media/Skeletons";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { type, id } = await params;
  if (type !== "movie" && type !== "tv" && type !== "live") {
    notFound();
  }

  return (
    <Suspense fallback={<HeroSkeleton />}>
      <WatchPageClient routeType={type} idOrSlug={id} />
    </Suspense>
  );
}

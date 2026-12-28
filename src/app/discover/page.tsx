import React, { Suspense } from "react";
import { DiscoverClient } from "@/components/hubs/DiscoverClient";
import { RailSkeleton } from "@/components/media/Skeletons";

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <RailSkeleton count={6} />
        </div>
      }
    >
      <DiscoverClient />
    </Suspense>
  );
}

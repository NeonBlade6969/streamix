"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { EmptyStateSvg } from "@/components/ui/BrandIcons";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <EmptyStateSvg className="h-28 w-28" />
      <h1 className="font-display mt-5 text-2xl font-bold text-white">
        Streamix Encountered an Issue
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        {error.message || "A temporary upstream metadata or network error occurred."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
      >
        <RefreshCw className="h-4 w-4" />
        Retry Request
      </button>
    </div>
  );
}

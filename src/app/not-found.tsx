import Link from "next/link";
import { EmptyStateSvg } from "@/components/ui/BrandIcons";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <EmptyStateSvg className="h-28 w-28" />
      <p className="font-mono-tech mt-4 text-xs uppercase tracking-widest text-violet-400">
        404 — Title Not Found
      </p>
      <h1 className="font-display mt-2 text-3xl font-bold text-white">
        Lost in the Void
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        The movie, series, or page you requested could not be found.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
      >
        Return Home
      </Link>
    </div>
  );
}

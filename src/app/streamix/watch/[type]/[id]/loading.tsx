export default function WatchLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 pt-6 pb-16 sm:px-6 lg:px-8 animate-in fade-in duration-150">
      <div className="flex items-center gap-3">
        <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
        <div className="space-y-2">
          <div className="skeleton-shimmer h-6 w-56 rounded-lg" />
          <div className="skeleton-shimmer h-3 w-32 rounded" />
        </div>
      </div>
      <div className="skeleton-shimmer aspect-video w-full rounded-3xl border border-white/[0.08]" />
    </div>
  );
}

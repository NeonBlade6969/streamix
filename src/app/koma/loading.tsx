export default function KomaLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8 animate-in fade-in duration-150">
      <div className="skeleton-shimmer h-28 w-full rounded-3xl border border-white/[0.06]" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton-shimmer aspect-[2/3] w-full rounded-2xl border border-white/[0.06]" />
            <div className="skeleton-shimmer h-4 w-3/4 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

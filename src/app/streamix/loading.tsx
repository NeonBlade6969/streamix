export default function StreamixLoading() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-8 sm:px-6 lg:px-8 animate-in fade-in duration-200">
      <div className="skeleton-shimmer h-[420px] w-full rounded-3xl border border-white/[0.06]" />
      <div className="space-y-4">
        <div className="skeleton-shimmer h-6 w-48 rounded-lg" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="skeleton-shimmer aspect-[2/3] w-44 shrink-0 rounded-2xl border border-white/[0.06]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

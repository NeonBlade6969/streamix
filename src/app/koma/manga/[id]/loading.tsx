export default function MangaDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 animate-in fade-in duration-150">
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="skeleton-shimmer aspect-[2/3] w-52 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-4">
          <div className="skeleton-shimmer h-10 w-2/3 rounded-xl" />
          <div className="skeleton-shimmer h-4 w-1/3 rounded" />
          <div className="flex gap-2">
            <div className="skeleton-shimmer h-6 w-20 rounded-full" />
            <div className="skeleton-shimmer h-6 w-20 rounded-full" />
            <div className="skeleton-shimmer h-6 w-20 rounded-full" />
          </div>
          <div className="skeleton-shimmer h-11 w-44 rounded-xl pt-2" />
        </div>
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-12 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

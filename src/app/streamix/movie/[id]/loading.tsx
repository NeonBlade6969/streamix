export default function DetailLoading() {
  return (
    <div className="pb-16 animate-in fade-in duration-150">
      <div className="relative min-h-[500px] border-b border-white/[0.07] bg-[#07070b]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:py-16">
          <div className="skeleton-shimmer hidden aspect-[2/3] w-52 shrink-0 rounded-2xl md:block" />
          <div className="flex-1 space-y-4 max-w-2xl">
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-6 w-16 rounded-full" />
              <div className="skeleton-shimmer h-6 w-16 rounded-full" />
              <div className="skeleton-shimmer h-6 w-20 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-12 w-3/4 rounded-xl" />
            <div className="skeleton-shimmer h-4 w-full rounded-lg" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded-lg" />
            <div className="flex gap-3 pt-3">
              <div className="skeleton-shimmer h-11 w-36 rounded-xl" />
              <div className="skeleton-shimmer h-11 w-36 rounded-xl" />
              <div className="skeleton-shimmer h-11 w-28 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

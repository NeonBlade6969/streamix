export default function ChapterReaderLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 animate-in fade-in duration-150">
      <div className="skeleton-shimmer h-14 w-full rounded-2xl" />
      <div className="skeleton-shimmer h-[75vh] w-full rounded-2xl" />
    </div>
  );
}

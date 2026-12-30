import { notFound } from "next/navigation";
import { Calendar, MapPin, User } from "lucide-react";
import { serverTmdbFetch } from "@/lib/tmdb-server";
import { TmdbPersonDetail } from "@/types/media";
import { tmdbImage } from "@/lib/tmdb";
import { MediaCard } from "@/components/media/MediaCard";

export const revalidate = 600;

export default async function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let person: TmdbPersonDetail;
  try {
    person = await serverTmdbFetch<TmdbPersonDetail>(
      `person/${id}`,
      { append_to_response: "combined_credits" },
      600
    );
  } catch {
    notFound();
  }

  const combined = [
    ...(person.combined_credits?.cast || []),
    ...(person.combined_credits?.crew || []),
  ];

  const dedupedMap = new Map<string, (typeof combined)[number]>();
  for (const item of combined) {
    if (item.media_type !== "movie" && item.media_type !== "tv") continue;
    const key = `${item.media_type}:${item.id}`;
    if (!dedupedMap.has(key)) {
      dedupedMap.set(key, item);
    }
  }

  const filmography = Array.from(dedupedMap.values())
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, 40);

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="surface-card flex flex-col gap-6 rounded-3xl p-6 sm:flex-row sm:p-8">
        <div className="w-44 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#050507] sm:w-56">
          <img
            src={tmdbImage(person.profile_path, "w500")}
            alt={person.name}
            className="aspect-[2/3] w-full object-cover"
          />
        </div>

        <div className="flex-1 space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-600/20 px-3 py-1 text-xs font-medium text-violet-200">
            <User className="h-3.5 w-3.5" />
            {person.known_for_department}
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
            {person.name}
          </h1>

          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            {person.birthday && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-violet-400" />
                Born {person.birthday}
              </span>
            )}
            {person.place_of_birth && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-violet-400" />
                {person.place_of_birth}
              </span>
            )}
          </div>

          <p className="max-w-3xl text-sm leading-relaxed text-slate-300 whitespace-pre-line">
            {person.biography || "Biography is currently unavailable for this talent."}
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            Known For &amp; Filmography
          </h2>
          <p className="text-xs text-slate-400">
            {filmography.length} credits sorted by popularity
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filmography.map((item) => (
            <MediaCard
              key={`${item.media_type}-${item.id}`}
              item={item}
              className="w-full"
            />
          ))}
        </div>
      </section>
    </div>
  );
}

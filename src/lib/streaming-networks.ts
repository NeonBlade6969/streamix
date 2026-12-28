export interface StreamingNetwork {
  id: string;
  name: string;
  shortMark: string;
  tagline: string;
  tvNetworkId: number;
  watchProviderId: number;
  accentHex: string;
  glowRgba: string;
  badgeText: string;
}

export const STREAMING_NETWORKS: StreamingNetwork[] = [
  {
    id: "netflix",
    name: "Netflix",
    shortMark: "N",
    tagline: "Originals, global thrillers, and flagship series",
    tvNetworkId: 213,
    watchProviderId: 8,
    accentHex: "#E50914",
    glowRgba: "rgba(229, 9, 20, 0.28)",
    badgeText: "4K HDR",
  },
  {
    id: "hulu",
    name: "Hulu",
    shortMark: "hulu",
    tagline: "FX originals, next-day TV, and acclaimed dramas",
    tvNetworkId: 453,
    watchProviderId: 15,
    accentHex: "#1CE783",
    glowRgba: "rgba(28, 231, 131, 0.25)",
    badgeText: "Originals",
  },
  {
    id: "apple-tv",
    name: "Apple TV+",
    shortMark: "TV+",
    tagline: "Prestige sci-fi, cinema, and auteur series",
    tvNetworkId: 2552,
    watchProviderId: 350,
    accentHex: "#E2E8F0",
    glowRgba: "rgba(226, 232, 240, 0.22)",
    badgeText: "4K Dolby",
  },
  {
    id: "prime-video",
    name: "Prime Video",
    shortMark: "prime",
    tagline: "Blockbuster action, fantasy epics, and exclusives",
    tvNetworkId: 1024,
    watchProviderId: 9,
    accentHex: "#00A8E1",
    glowRgba: "rgba(0, 168, 225, 0.28)",
    badgeText: "Prime",
  },
  {
    id: "disney-plus",
    name: "Disney+",
    shortMark: "D+",
    tagline: "Marvel, Star Wars, Pixar, and family classics",
    tvNetworkId: 2739,
    watchProviderId: 337,
    accentHex: "#3B82F6",
    glowRgba: "rgba(59, 130, 246, 0.28)",
    badgeText: "IMAX",
  },
  {
    id: "max",
    name: "Max",
    shortMark: "max",
    tagline: "HBO prestige dramas, DC Universe, and Warner films",
    tvNetworkId: 49,
    watchProviderId: 1899,
    accentHex: "#818CF8",
    glowRgba: "rgba(129, 140, 248, 0.28)",
    badgeText: "HBO",
  },
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    shortMark: "CR",
    tagline: "Simulcast anime, shonen hits, and sub/dub series",
    tvNetworkId: 1112,
    watchProviderId: 283,
    accentHex: "#F97316",
    glowRgba: "rgba(249, 115, 22, 0.28)",
    badgeText: "Simulcast",
  },
  {
    id: "paramount-plus",
    name: "Paramount+",
    shortMark: "P+",
    tagline: "Star Trek universe, Showtime hits, and cinema",
    tvNetworkId: 4330,
    watchProviderId: 531,
    accentHex: "#2563EB",
    glowRgba: "rgba(37, 99, 235, 0.28)",
    badgeText: "Showtime",
  },
];

export function getNetworkById(id: string | null | undefined): StreamingNetwork {
  return (
    STREAMING_NETWORKS.find((n) => n.id === id) ?? STREAMING_NETWORKS[0]
  );
}

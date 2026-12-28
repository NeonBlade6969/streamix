# Streamix

Flagship streaming platform for **Movies**, **TV Shows**, **Anime**, and **Live TV/Sports** featuring a 10-provider streaming engine, server-side TMDB & MAL mapping proxies, and serverless WebRTC P2P Watch Together rooms.

## Architecture

- **Framework:** Next.js 15 (App Router, TypeScript strict mode)
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion (`AnimatePresence`, `layoutId` shared-element transitions)
- **State & Caching:** Zustand (`localStorage` persistence + JSON export/import) & TanStack Query
- **P2P Watch Together:** PeerJS over WebRTC DataChannels (two-way StreamBetter sync + Universal Ready Check & Room Clock)
- **API Proxies:**
  - `/api/tmdb/[...path]` — Server-side TMDB proxy
  - `/api/frembed/domain` — Dynamic Frembed domain resolver (1h cache)
  - `/api/providers/primesrc` — PrimeSrc server pre-check
  - `/api/providers/superembed-check` — MultiEmbed VIP availability check
  - `/api/anime/map` — TMDB to MyAnimeList ID mapping via AniList GraphQL & Jikan

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
TMDB_API_KEY=your_tmdb_api_key_here
TMDB_READ_ACCESS_TOKEN=your_tmdb_read_access_token_here
NEXSTREAM_API_KEY=your_nexstream_api_key_here
```

Never commit `.env.local`.

## Local Development

```bash
npm install
npm run dev
```

Verify types, linting, and production build:

```bash
npm run typecheck
npm run lint
npm run build
```

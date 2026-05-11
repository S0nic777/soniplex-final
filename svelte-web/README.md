# Soniplex SvelteKit Frontend

This is the new SvelteKit frontend for Soniplex, replacing the legacy Next.js application to solve DOM rendering crashes and implement a robust Vidstack player.

## Features
- **SvelteKit + TailwindCSS:** Recreates the dark cinema UI with zero React overhead.
- **Vidstack Player:** Complete native integration replacing Video.js. Includes PiP, media session, skip buttons, speed control, and seamless background playback.
- **Server API Routes:** `torrent/resolve`, `torrent/stream`, and `prowlarr/search` have all been migrated to SvelteKit `+server.ts` endpoints.
- **Docker Support:** Runs via `@sveltejs/adapter-node` on port 3000.

## Setup Instructions

1. The `docker-compose.yml` file has already been updated to point to `soniplex/svelte-web`.
2. To start the new environment:
   ```bash
   docker-compose up -d --build
   ```
3. Nginx will automatically route port 80 traffic to the new Svelte container on port 3000.
4. Enjoy a crash-free, DOM-stable video player with Vidstack.

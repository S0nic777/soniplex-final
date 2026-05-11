# Soniplex

Soniplex is an ultra-premium, self-hosted streaming and media management platform. It offers a "Netflix-like" unified experience by bringing together your local media library (via Jellyfin) and instant global cloud discovery (via TMDB and TorrServer) into a single, seamless dashboard.

## 🚀 Key Features

- **Dual-Discovery Engine:** Seamlessly search and browse media from your local library (Jellyfin) and the global cloud (TMDB).
- **Instant Magnet Streaming:** Watch online content instantly in your browser without waiting for full downloads, powered by TorrServer.
- **Auto-Transcoding Pipeline:** Native support for all major codecs. H.265/HEVC streams are detected and transcoded on-the-fly to H.264 via FFmpeg, ensuring zero "black screen" issues across devices.
- **High-Performance Architecture:** Video streams are routed through a highly optimized Nginx gateway with direct native piping, bypassing backend framework overhead for sub-100ms latency.
- **Cinematic UI:** A sleek, responsive dark-mode UI with beautiful backdrops, custom scrollbars, and fluid animations.
- **Right-Side Navigation Drawer:** A professional sidebar menu containing profile settings and universal navigation.
- **SvelteKit + Vidstack Migration:** The frontend has been newly migrated to SvelteKit and Vidstack, completely eliminating React DOM crashes and enabling advanced player features like Picture-in-Picture and background play.
- **Direct Downloads:** Native handoffs for Magnet links directly to your local torrent client (e.g., qBittorrent) for maximum speed.
- **Automated Media Requests:** Deep integration with Jellyseerr and the *arr suite for seamless media requests.

## 🏗️ Technology Stack

- **Frontend:** SvelteKit, TailwindCSS, Lucide Icons
- **Video Player:** Vidstack (`<media-player>`)
- **Backend/API:** Node.js (via SvelteKit endpoints), Axios
- **Streaming Engine:** TorrServer
- **Media Vault:** Jellyfin
- **Indexers:** Prowlarr
- **Proxy/Gateway:** Nginx

## ⚙️ Architecture

The Soniplex architecture uses a unified Port 80 Nginx Gateway to resolve CORS issues and maximize video throughput:

- **Nginx (Port 80):** Routes UI traffic to the Svelte app and explicitly handles Range requests and zero-buffering for raw video streams to TorrServer.
- **SvelteKit Node Server (Port 3000):** Serves the UI, manages Auth, and resolves magnet links.
- **TorrServer (Port 8090):** Downloads torrent chunks into RAM and serves raw video streams.

## 🐳 Running Locally (Docker)

1. Clone the repository.
2. Fill out your `.env.local` files inside `./svelte-web` with your TMDB and Jellyfin API keys.
3. Bring up the stack:

```bash
docker-compose up -d --build
```

Access the application by navigating to `http://localhost` in your browser.

## 📝 License

This project is open-source and intended for personal/home lab use.

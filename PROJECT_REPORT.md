# Soniplex Project Report
Date: Saturday, 11 April 2026
OS: win32 (Project stored on E: drive)

## 1 — Project Structure

- **soniplex/**: Root project folder.
  - **.env**: Environment variables for the Docker stack (TZ, API keys).
  - **.env.example**: Template for environment variables.
  - **.gitignore**: Git exclusion rules.
  - **docker-compose.yml**: Main orchestration file defining all media services (Movies, TV, Books, Music).
  - **setup.sh**: Shell script for automated directory creation and permission setting.
  - **README.md**: High-level project documentation.
  - **config/**: Persistent storage for service configurations.
    - **jellyfin/**: Jellyfin Media Server configurations.
    - **jellyseerr/**: Media request management settings.
    - **prowlarr/**: Indexer manager.
    - **qbittorrent/**: Torrent client settings.
    - **radarr/**: Movie collection manager.
    - **sonarr/**: TV series collection manager.
    - **kavita/**: E-book library and reader settings.
    - **audiobookshelf/**: Audiobook and podcast streaming settings.
    - **navidrome/**: Music streaming server settings.
    - **readarr/**: Book automation manager.
    - **lidarr/**: Music automation manager.
    - **deemix/**: High-quality music downloader settings.
  - **downloads/**: In-progress and completed torrent data.
  - **media/**: Final, organized media library.
    - **movies/**: Finalized movie files.
    - **tv/**: Organized TV show episodes.
    - **books/**: E-books and comics.
    - **audiobooks/**: Audiobook files.
    - **music/**: Music library (FLAC/MP3).
  - **web/**: Next.js frontend application.
    - **src/app/**: Pages including `/movies`, `/shows`, `/books`, `/music`.
    - **src/components/**: Reusable UI components including `AudioPlayer`, `BookCard`, `MusicCard`.
    - **src/lib/**: API clients for all *arr services, Jellyfin, Kavita, Audiobookshelf, and Navidrome.
    - **src/context/**: `AudioPlayerContext` for persistent playback.
    - **prisma/**: Local database schema (User data, watch history).

## 2 — Docker Compose Analysis

### File: `soniplex/docker-compose.yml` (Full Content)

```yaml
services:
  qbittorrent:
    image: lscr.io/linuxserver/qbittorrent:latest
    container_name: qbittorrent
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=${TZ}
      - WEBUI_PORT=8080
    volumes:
      - ./config/qbittorrent:/config
      - ./downloads:/downloads
    ports:
      - "8080:8080"
      - "6881:6881/tcp"
      - "6881:6881/udp"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  prowlarr:
    image: lscr.io/linuxserver/prowlarr:latest
    container_name: prowlarr
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=${TZ}
    volumes:
      - ./config/prowlarr:/config
    ports:
      - "9696:9696"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  radarr:
    image: lscr.io/linuxserver/radarr:latest
    container_name: radarr
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=${TZ}
    volumes:
      - ./config/radarr:/config
      - ./media/movies:/movies
      - ./downloads:/downloads
    ports:
      - "7878:7878"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  sonarr:
    image: lscr.io/linuxserver/sonarr:latest
    container_name: sonarr
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=${TZ}
    volumes:
      - ./config/sonarr:/config
      - ./media/tv:/tv
      - ./downloads:/downloads
    ports:
      - "8989:8989"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  jellyfin:
    image: jellyfin/jellyfin:latest
    container_name: jellyfin
    environment:
      - JELLYFIN_PublishedServerUrl=http://localhost:8096
    volumes:
      - ./config/jellyfin:/config
      - ./media:/media:ro
      - jellyfin-cache:/cache
    ports:
      - "8096:8096"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  jellyseerr:
    image: fallenbagel/jellyseerr:latest
    container_name: jellyseerr
    environment:
      - LOG_LEVEL=debug
      - TZ=${TZ}
    volumes:
      - ./config/jellyseerr:/app/config
    ports:
      - "5055:5055"
    depends_on:
      - jellyfin
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  soniplex-web:
    build:
      context: ./web
      dockerfile: Dockerfile
    container_name: soniplex-web
    env_file:
      - ./web/.env.local
    ports:
      - "3000:3000"
    depends_on:
      - jellyfin
      - jellyseerr
      - radarr
      - sonarr
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  flaresolverr:
    image: ghcr.io/flaresolverr/flaresolverr:latest
    container_name: flaresolverr
    environment:
      - LOG_LEVEL=${LOG_LEVEL:-info}
      - TZ=${TZ}
    ports:
      - "8191:8191"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  kavita:
    image: kizaing/kavita:latest
    container_name: kavita
    environment:
      - TZ=${TZ}
    volumes:
      - ./config/kavita:/kavita/config
      - ./media/books:/books
    ports:
      - "5000:5000"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  audiobookshelf:
    image: ghcr.io/advplyr/audiobookshelf:latest
    container_name: audiobookshelf
    environment:
      - TZ=${TZ}
    volumes:
      - ./config/audiobookshelf:/config
      - ./config/audiobookshelf/metadata:/metadata
      - ./media/audiobooks:/audiobooks
      - ./media/books:/ebooks
    ports:
      - "13378:80"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  navidrome:
    image: deluan/navidrome:latest
    container_name: navidrome
    environment:
      - TZ=${TZ}
      - ND_SCANSCHEDULE=1h
      - ND_LOGLEVEL=info
      - ND_SESSIONTIMEOUT=24h
      - ND_BASEURL=
      - ND_ENABLEGRAVATAR=true
    volumes:
      - ./config/navidrome:/data
      - ./media/music:/music:ro
    ports:
      - "4533:4533"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  readarr:
    image: lscr.io/linuxserver/readarr:develop
    container_name: readarr
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=${TZ}
    volumes:
      - ./config/readarr:/config
      - ./media/books:/books
      - ./media/audiobooks:/audiobooks
      - ./downloads:/downloads
    ports:
      - "8787:8787"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  lidarr:
    image: lscr.io/linuxserver/lidarr:latest
    container_name: lidarr
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=${TZ}
    volumes:
      - ./config/lidarr:/config
      - ./media/music:/music
      - ./downloads:/downloads
    ports:
      - "8686:8686"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

  deemix:
    image: registry.gitlab.com/bockiii/deemix-docker:latest
    container_name: deemix
    environment:
      - PUID=1000
      - PGID=1000
      - UMASK_SET=022
    volumes:
      - ./config/deemix:/config
      - ./media/music:/downloads
    ports:
      - "6595:6595"
    restart: unless-stopped
    networks:
      - soniplex-net
    dns:
      - 8.8.8.8
      - 1.1.1.1

volumes:
  jellyfin-cache:

networks:
  soniplex-net:
    name: soniplex-net
    driver: bridge
```

### Service Summary

| Service | Image | Ports | Purpose |
|---------|-------|-------|---------|
| **qbittorrent** | `qbittorrent:latest` | 8080 | Torrent Client |
| **prowlarr** | `prowlarr:latest` | 9696 | Indexer Proxy |
| **radarr** | `radarr:latest` | 7878 | Movie Automation |
| **sonarr** | `sonarr:latest` | 8989 | TV Automation |
| **jellyfin** | `jellyfin:latest` | 8096 | Media Server |
| **jellyseerr** | `jellyseerr:latest` | 5055 | Requests |
| **kavita** | `kavita:latest` | 5000 | E-books |
| **audiobookshelf**| `audiobookshelf:latest`| 13378 | Audiobooks |
| **navidrome** | `navidrome:latest` | 4533 | Music Server |
| **readarr** | `readarr:develop` | 8787 | Book Automation |
| **lidarr** | `lidarr:latest` | 8686 | Music Automation |
| **deemix** | `deemix-docker:latest` | 6595 | Music DL |
| **soniplex-web** | `(Custom Build)` | 3000 | Frontend UI |

## 3 — Environment Variables

### File: `soniplex/.env`
- `TZ`: `Asia/Kolkata`
- `JELLYFIN_URL`, `RADARR_URL`, `SONARR_URL`, `JELLYSEERR_URL`
- `KAVITA_URL`, `AUDIOBOOKSHELF_URL`, `READARR_URL`, `NAVIDROME_URL`, `LIDARR_URL`
- API Keys for all services (Redacted).

### File: `soniplex/web/.env.local`
- API Keys for all services.
- `DATABASE_URL`: `file:./dev.db`
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL`

## 4 — Volume and Path Analysis

| Host Path | Purpose |
|-----------|---------|
| `./config/*` | Service-specific configuration and databases. |
| `./downloads` | Global download directory for all *arrs and qBittorrent. |
| `./media/movies`| Movie library. |
| `./media/tv` | TV show library. |
| `./media/books` | E-book/Comic library. |
| `./media/audiobooks`| Audiobook library. |
| `./media/music` | Music library. |

## 5 — Network Configuration

- **Bridge Network:** `soniplex-net` allows services to communicate via container names.
- **Proxy/Tunnel:** An active `ngrok` tunnel was detected pointing to Jellyfin (8096).
- **Web App:** Communicates with all backends via server-side API clients.

## 8 — Inter-service Connections

- **Automation:** Readarr and Lidarr are integrated with the download client (qBittorrent) and indexer proxy (Prowlarr).
- **Discovery:** Jellyseerr handles requests for Movies and TV, while the Soniplex UI provides direct management for Books and Music.
- **Frontend:** The Next.js app uses specialized API clients (`kavita.ts`, `audiobookshelf.ts`, `navidrome.ts`) to unify the experience.

## 9 — Migration Readiness

- **Setup Script:** `setup.sh` ensures all directories exist with correct permissions before starting Docker.
- **Path Portability:** All paths in `docker-compose.yml` are relative (`./`), making it easy to clone and run on any Linux system (with minor UID adjustments).

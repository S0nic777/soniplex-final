#!/bin/bash

# --- PROJECT ROOT DIRECTORIES ---
mkdir -p data/media/movies
mkdir -p data/media/tv
mkdir -p data/media/books
mkdir -p data/media/audiobooks
mkdir -p data/media/music
mkdir -p data/downloads/complete
mkdir -p data/downloads/incomplete
mkdir -p data/personal/photos
mkdir -p data/personal/files

# --- CONFIG DIRECTORIES ---
mkdir -p config/qbittorrent
mkdir -p config/prowlarr
mkdir -p config/radarr
mkdir -p config/sonarr
mkdir -p config/jellyfin
mkdir -p config/jellyseerr
mkdir -p config/kavita
mkdir -p config/audiobookshelf/metadata
mkdir -p config/navidrome
mkdir -p config/readarr
mkdir -p config/lidarr
mkdir -p config/deemix
mkdir -p config/torrserver
mkdir -p config/immich/db
mkdir -p config/filebrowser
mkdir -p config/portainer

# --- PERMISSIONS ---
# Assume PUID/PGID 1000
chown -R 1000:1000 data
chown -R 1000:1000 config

echo "✅ Ultimate Soniplex data structure initialized successfully."

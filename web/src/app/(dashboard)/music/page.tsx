'use client';

import React, { useState } from 'react';
import MediaGrid from '@/components/media/MediaGrid';
import MusicCard from '@/components/media/MusicCard';
import { Music, Loader2, Search } from 'lucide-react';

export default function MusicPage() {
  const [isLoading, setIsLoading] = useState(false);
  const albums: any[] = [];
  const recentlyPlayed: any[] = [];
  const recentlyAdded: any[] = [];
  const artists: any[] = [];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-soniplex-accent animate-spin" />
        <p className="text-soniplex-text-secondary font-medium animate-pulse">Loading Music Library...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-end gap-4">
          <div className="p-3 bg-soniplex-accent/10 rounded-2xl">
            <Music className="w-8 h-8 text-soniplex-accent" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">Music</h1>
            <p className="text-soniplex-text-secondary font-medium">{albums.length} albums in your library</p>
          </div>
        </div>

        <div className="relative max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search artists, albums, tracks..." 
            className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-soniplex-accent/50 transition-all"
          />
        </div>
      </div>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Recently Played</h2>
          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            {recentlyPlayed.map((album) => (
              <div key={album.id} className="min-w-[200px] w-[200px]">
                <MusicCard {...album} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Added Albums */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Recently Added Albums</h2>
        {recentlyAdded.length > 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            {recentlyAdded.map((album) => (
              <div key={album.id} className="min-w-[200px] w-[200px]">
                <MusicCard {...album} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500 text-center">
            <Music className="w-10 h-10 mb-2 opacity-20" />
            <p>No recently added albums</p>
          </div>
        )}
      </section>

      {/* Your Artists */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Artists</h2>
        {artists.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {artists.map((artist) => (
              <div key={artist.id} className="flex flex-col items-center gap-3 group cursor-pointer">
                <div className="relative aspect-square w-full rounded-full overflow-hidden border-2 border-transparent group-hover:border-soniplex-accent transition-all duration-300">
                  <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                    <Music className="w-10 h-10 text-zinc-600" />
                  </div>
                </div>
                <p className="text-white font-medium text-sm group-hover:text-soniplex-accent transition-colors">{artist.name}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500 text-center">
            <Music className="w-10 h-10 mb-2 opacity-20" />
            <p>No artists found</p>
          </div>
        )}
      </section>

      {/* Full Album Grid */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Full Collection</h2>
        {albums.length > 0 ? (
          <MediaGrid>
            {albums.map((album) => (
              <MusicCard key={album.id} {...album} />
            ))}
          </MediaGrid>
        ) : (
          <div className="py-20 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500 text-center px-4">
            <Music className="w-12 h-12 mb-4 opacity-20" />
            <h3 className="text-lg font-semibold text-zinc-400">Your library is empty</h3>
            <p className="max-w-xs">Connect Navidrome or add music to your media/music folder to get started.</p>
          </div>
        )}
      </section>
    </div>
  );
}

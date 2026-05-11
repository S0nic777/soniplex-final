'use client';

import React from 'react';
import MediaHero from '@/components/media/MediaHero';
import MediaGrid from '@/components/media/MediaGrid';
import MediaCard from '@/components/media/MediaCard';
import { useLibrary } from '@/hooks/useLibrary';
import { useDiscover } from '@/hooks/useDiscover';
import { useRequests } from '@/hooks/useRequests';
import RequestCard from '@/components/requests/RequestCard';
import { Skeleton } from '@/components/ui/skeleton';
import TrendingCard from '@/components/media/TrendingCard';

export default function HomePage() {
  const { movies, shows, recentlyAdded, isLoading: libraryLoading } = useLibrary();
  const { trending, popularMovies, popularTv, anime, actionMovies, isLoading: discoverLoading } = useDiscover();
  const { requests } = useRequests();

  // PRIORITIZE ONLINE TRENDING FOR HERO
  const heroItem = (trending && trending.length > 0 ? {
    id: trending[0].id.toString(),
    title: trending[0].title || trending[0].name,
    overview: trending[0].overview,
    posterPath: trending[0].posterPath?.startsWith('http') ? trending[0].posterPath : `https://image.tmdb.org/t/p/w500${trending[0].posterPath}`,
    backdropPath: trending[0].backdropPath?.startsWith('http') ? trending[0].backdropPath : `https://image.tmdb.org/t/p/original${trending[0].backdropPath || trending[0].posterPath}`,
    genres: [],
    mediaType: trending[0].mediaType || 'movie',
    voteAverage: trending[0].voteAverage || 8.5
  } : null) || (recentlyAdded?.[0] ? { ...recentlyAdded[0], mediaType: 'movie' } : null);

  const pendingRequests = requests?.filter((r) => r.status === 'pending') || [];

  return (
    <div className="space-y-16 pb-24 px-4 md:px-8">
      {/* 1. CINEMATIC HERO */}
      <section className="-mx-4 md:-mx-8 -mt-8">
        {heroItem ? (
          <MediaHero item={heroItem as any} />
        ) : (
          <div className="w-full h-[80vh] bg-zinc-900 animate-pulse flex items-center justify-center">
             <p className="text-zinc-700 font-black uppercase tracking-[0.5em]">Establishing Connection...</p>
          </div>
        )}
      </section>

      {/* 2. GLOBAL TRENDING */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Global Top 10</h2>
            <p className="text-soniplex-accent text-[10px] font-black uppercase tracking-[0.3em] mt-1">Live Cloud Discovery</p>
          </div>
        </div>
        
        {trending.length > 0 ? (
          <MediaGrid>
            {trending.slice(1, 13).map((item: any) => (
              <TrendingCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        ) : discoverLoading && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="aspect-[2/3] bg-white/5 rounded-[32px] animate-pulse" />)}
          </div>
        )}
      </section>

      {/* 3. POPULAR MOVIES */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Blockbuster Movies</h2>
            <p className="text-soniplex-accent text-[10px] font-black uppercase tracking-[0.3em] mt-1">Live Cloud Discovery</p>
          </div>
        </div>
        
        {popularMovies.length > 0 && (
          <MediaGrid>
            {popularMovies.slice(0, 12).map((item: any) => (
              <TrendingCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        )}
      </section>

      {/* 4. ANIME SENSATION */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Anime Sensations</h2>
            <p className="text-soniplex-accent text-[10px] font-black uppercase tracking-[0.3em] mt-1">Live Cloud Discovery</p>
          </div>
        </div>
        
        {anime.length > 0 && (
          <MediaGrid>
            {anime.slice(0, 12).map((item: any) => (
              <TrendingCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        )}
      </section>

      {/* 5. POPULAR TV SHOWS */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Binge-Worthy Shows</h2>
            <p className="text-soniplex-accent text-[10px] font-black uppercase tracking-[0.3em] mt-1">Live Cloud Discovery</p>
          </div>
        </div>
        
        {popularTv.length > 0 && (
          <MediaGrid>
            {popularTv.slice(0, 12).map((item: any) => (
              <TrendingCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        )}
      </section>

      {/* 6. ACTION & ADVENTURE */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Action & Adventure</h2>
            <p className="text-soniplex-accent text-[10px] font-black uppercase tracking-[0.3em] mt-1">Live Cloud Discovery</p>
          </div>
        </div>
        
        {actionMovies.length > 0 && (
          <MediaGrid>
            {actionMovies.slice(0, 12).map((item: any) => (
              <TrendingCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        )}
      </section>

      {/* 7. YOUR LOCAL MOVIES */}
      <section className="space-y-6 pt-8 border-t border-white/5">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-white tracking-tighter uppercase opacity-40">Your Local Movies</h2>
        </div>

        {movies && movies.length > 0 ? (
          <MediaGrid>
            {movies.slice(0, 12).map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        ) : libraryLoading ? (
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[2/3] bg-white/5 rounded-2xl animate-pulse" />
              ))}
           </div>
        ) : (
          <div className="py-12 text-center bg-white/[0.01] rounded-[40px] border border-dashed border-white/5">
            <p className="text-zinc-700 font-bold uppercase tracking-widest text-xs">Offline Movie Vault Empty</p>
          </div>
        )}
      </section>

      {/* 5. YOUR LOCAL SHOWS */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-white tracking-tighter uppercase opacity-40">Your Local Shows</h2>
        </div>

        {shows && shows.length > 0 ? (
          <MediaGrid>
            {shows.slice(0, 12).map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </MediaGrid>
        ) : libraryLoading ? (
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[2/3] bg-white/5 rounded-2xl animate-pulse" />
              ))}
           </div>
        ) : (
          <div className="py-12 text-center bg-white/[0.01] rounded-[40px] border border-dashed border-white/5">
            <p className="text-zinc-700 font-bold uppercase tracking-widest text-xs">Offline Show Vault Empty</p>
          </div>
        )}
      </section>

      {/* 6. ACTIVE REQUESTS */}
      {pendingRequests.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-white/5">
          <h2 className="text-2xl font-bold text-white tracking-tight uppercase">Processing Downloads</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pendingRequests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

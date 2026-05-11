'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Info } from 'lucide-react';
import { Movie, Show } from '@/types/media';
import DownloadButton from './DownloadButton';

interface MediaHeroProps {
  item: Movie | Show;
}

const MediaHero: React.FC<MediaHeroProps> = ({ item }) => {
  if (!item) return null;

  // Resolve correct image URL (local vs online)
  const backdropUrl = item.backdropPath?.startsWith('http') 
    ? item.backdropPath 
    : `/api/jellyfin/Items/${item.id}/Images/Backdrop?quality=90`;

  const title = item.title || 'Untitled';
  const isOnline = (item as any).id.length < 10; // Online TMDB IDs are numeric/short
  const watchUrl = `/watch/${item.id}${isOnline ? `?type=online&mediaType=${(item as any).mediaType || 'movie'}` : ''}`;

  return (
    <div className="relative w-full h-[70vh] min-h-[500px] overflow-hidden rounded-3xl shadow-2xl mb-12 border border-white/5">
      {/* Background Backdrop */}
      <div className="absolute inset-0">
        <Image
          src={backdropUrl}
          alt={title}
          fill
          className="object-cover"
          priority
          unoptimized
        />
        {/* Gradients to blend */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex flex-col justify-center px-8 md:px-16 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Genre Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            {isOnline && <span className="px-2 py-0.5 bg-soniplex-accent text-black text-[10px] font-black rounded uppercase tracking-tighter">Live Stream</span>}
            {item.genres?.slice(0, 3).map((genre) => (
              <span
                key={genre}
                className="px-3 py-1 bg-zinc-800/80 backdrop-blur-md text-zinc-200 text-xs font-medium rounded-full border border-zinc-700/50"
              >
                {genre}
              </span>
            ))}
          </div>

          <h1 className="text-4xl md:text-7xl font-black text-white mb-4 leading-tight font-display">
            {title}
          </h1>

          <p className="text-zinc-300 text-base md:text-lg mb-8 line-clamp-3 md:line-clamp-4 max-w-xl leading-relaxed">
            {item.overview}
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href={watchUrl}
              className="flex items-center gap-2 px-8 py-3 bg-soniplex-accent hover:bg-soniplex-accent-dim text-black font-bold rounded-xl transition-all transform hover:scale-105"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Watch Now</span>
            </Link>
            
            {!isOnline && <DownloadButton itemId={item.id} title={title} />}

            <Link
              href={watchUrl}
              className="flex items-center gap-2 px-8 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold rounded-xl transition-all border border-white/10"
            >
              <Info className="w-5 h-5" />
              <span>Details</span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Bottom info indicators (Year, Rating etc) */}
      <div className="absolute bottom-8 right-8 md:right-16 flex items-center gap-6 text-zinc-400 font-medium">
        {item.releaseDate && (
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Release Year</span>
            <span className="text-white">{item.releaseDate.length > 4 ? new Date(item.releaseDate).getFullYear() : item.releaseDate}</span>
          </div>
        )}
        {item.voteAverage && (
          <div className="flex flex-col items-end border-l border-zinc-800 pl-6">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">Rating</span>
            <span className="text-white">{item.voteAverage.toFixed(1)} / 10</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaHero;

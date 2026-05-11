'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Download, Zap, X, Loader2 } from 'lucide-react';

interface TrendingCardProps {
  item: any;
}

const TrendingCard: React.FC<TrendingCardProps> = ({ item }) => {
  const title = item.title || item.name;
  
  // Robust image URL resolution
  let posterUrl = '/placeholder.png';
  if (item.posterPath) {
    posterUrl = item.posterPath.startsWith('http') 
      ? item.posterPath 
      : `https://image.tmdb.org/t/p/w500${item.posterPath}`;
  }

  const handleClick = () => {
    // Navigate to the cinematic details page with the online flag
    window.location.href = `/watch/${item.id}?type=online&mediaType=${item.mediaType || 'movie'}`;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      onClick={handleClick}
      className="relative group bg-zinc-900 rounded-2xl overflow-hidden shadow-lg aspect-[2/3] border border-white/5 cursor-pointer"
    >
      <Image
        src={posterUrl}
        alt={title}
        fill
        className="object-cover transition-opacity group-hover:opacity-40"
        unoptimized
      />

      <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-black via-black/20 to-transparent">
        <h3 className="text-white font-bold text-sm line-clamp-2">{title}</h3>
        <div className="flex gap-2 mt-3">
          <div className="flex-1 bg-soniplex-accent text-black font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1">
            <Zap size={12} fill="currentColor" />
            Watch Online
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TrendingCard;

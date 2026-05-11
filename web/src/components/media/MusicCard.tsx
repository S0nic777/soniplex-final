'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

interface MusicCardProps {
  id: string;
  albumName: string;
  artistName: string;
  coverArtUrl: string;
  year?: string | number;
  onPlay?: () => void;
}

const MusicCard: React.FC<MusicCardProps> = ({ id, albumName, artistName, coverArtUrl, year, onPlay }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative group bg-zinc-900 rounded-lg overflow-hidden shadow-lg aspect-square cursor-pointer border border-white/5"
    >
      <Link href={`/music/album/${id}`} className="block w-full h-full">
        {coverArtUrl ? (
          <Image
            src={coverArtUrl}
            alt={albumName}
            fill
            className="object-cover transition-opacity duration-300 group-hover:opacity-40"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 16vw"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-800">
            <span className="text-zinc-500 text-sm text-center px-2">{albumName}</span>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
          <div className="mb-2">
            <h3 className="text-white font-bold text-sm line-clamp-2 leading-tight">
              {albumName}
            </h3>
            <p className="text-zinc-400 text-xs mt-1 line-clamp-1">{artistName}</p>
            {year && <p className="text-zinc-500 text-[10px] mt-0.5">{year}</p>}
          </div>

          <div className="flex items-center gap-2 mt-2">
            <button
              className="p-3 bg-soniplex-accent text-black rounded-full hover:bg-soniplex-accent-dim transition-colors"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onPlay) onPlay();
              }}
            >
              <Play className="w-5 h-5 fill-current" />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default MusicCard;

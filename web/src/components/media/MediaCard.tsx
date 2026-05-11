'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Info } from 'lucide-react';
import { Movie, Show } from '@/types/media';
import DownloadButton from './DownloadButton';

interface MediaCardProps {
  item: Movie | Show;
}

const MediaCard: React.FC<MediaCardProps> = ({ item }) => {
  if (!item) return null;

  // Use the API proxy for images to avoid CORS and auth issues
  const getImageUrl = (itemId: string, type: string = 'Primary') => {
    return `/api/jellyfin/Items/${itemId}/Images/${type}?quality=90`;
  };

  const progress = (item as any).userData?.percentComplete || 0;
  const itemId = item.id;
  const title = item.title || 'Untitled';

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative group bg-zinc-900 rounded-lg overflow-hidden shadow-lg aspect-[2/3] cursor-pointer border border-white/5"
    >
      <Link href={`/watch/${itemId}`} className="block w-full h-full">
        {itemId ? (
          <Image
            src={getImageUrl(itemId)}
            alt={title}
            fill
            className="object-cover transition-opacity duration-300 group-hover:opacity-40"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 16vw"
            unoptimized // Jellyfin images are already optimized or don't support Next.js image optimization headers easily
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-800">
            <span className="text-zinc-500 text-sm text-center px-2">{title}</span>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
          <div className="mb-2">
            <h3 className="text-white font-bold text-sm line-clamp-2 leading-tight">
              {title}
            </h3>
            {item.releaseDate && (
              <p className="text-zinc-400 text-xs mt-1">
                {item.releaseDate.length > 4 ? new Date(item.releaseDate).getFullYear() : item.releaseDate}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 mt-2">
            <div
              className="p-2 bg-soniplex-accent text-black rounded-full hover:bg-soniplex-accent-dim transition-colors"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.href = `/watch/${itemId}`;
              }}
            >
              <Play className="w-4 h-4 fill-current" />
            </div>
            <DownloadButton itemId={itemId} title={title} size="sm" />
            <Link
              href={`/watch/${itemId}`} // Redirecting to watch for now as it contains details
              className="p-2 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <Info className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Progress Bar */}
        {progress > 0 && progress < 100 && (
          <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-800">
            <div
              className="h-full bg-soniplex-accent"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </Link>
    </motion.div>
  );
};

export default MediaCard;

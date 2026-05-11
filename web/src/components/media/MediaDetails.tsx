'use client';

import React from 'react';
import Image from 'next/image';
import { Clock, Calendar, Star, Info, Users, Tag } from 'lucide-react';
import { Movie, Show } from '@/types/media';
import DownloadButton from './DownloadButton';
import { motion } from 'framer-motion';

interface MediaDetailsProps {
  item: Movie | Show;
}

const MediaDetails: React.FC<MediaDetailsProps> = ({ item }) => {
  const getImageUrl = (itemId: string, type: string = 'Primary') => {
    const baseUrl = process.env.NEXT_PUBLIC_JELLYFIN_URL || '';
    return `${baseUrl}/Items/${itemId}/Images/${type}?quality=90`;
  };

  const runtimeHours = Math.floor(((item as any).runtime || 0) / 60);
  const runtimeMinutes = ((item as any).runtime || 0) % 60;

  return (
    <div className="bg-zinc-950 min-h-screen text-white pt-12 pb-24 px-6 md:px-12">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-12">
        {/* Left Column: Poster & Actions */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-6"
        >
          <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-1 ring-zinc-800">
            <Image
              src={getImageUrl(item.id)}
              alt={item.title}
              fill
              className="object-cover"
              priority
            />
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            <DownloadButton itemId={item.id} variant="full" />
            <button className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-all">
              Add to List
            </button>
          </div>

          <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800/50">
            <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4">Metadata</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-zinc-300">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span>{item.voteAverage?.toFixed(1) || 'N/A'} / 10 Rating</span>
              </div>
              <div className="flex items-center gap-3 text-zinc-300">
                <Calendar className="w-4 h-4 text-zinc-500" />
                <span>{item.releaseDate ? new Date(item.releaseDate).toLocaleDateString() : 'Unknown Date'}</span>
              </div>
              <div className="flex items-center gap-3 text-zinc-300">
                <Clock className="w-4 h-4 text-zinc-500" />
                <span>
                  {runtimeHours > 0 ? `${runtimeHours}h ` : ''}
                  {runtimeMinutes > 0 ? `${runtimeMinutes}m` : (runtimeHours === 0 ? 'N/A' : '')}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-8"
        >
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
              {item.title}
            </h1>
            {item.originalTitle && item.originalTitle !== item.title && (
              <p className="text-xl text-zinc-500 font-medium mb-4 italic">"{item.originalTitle}"</p>
            )}
            
            <div className="flex flex-wrap gap-2 mb-8">
              {item.genres?.map((genre) => (
                <span
                  key={genre}
                  className="px-4 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-bold rounded-full hover:border-zinc-700 transition-colors"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>

          <section>
            <h3 className="flex items-center gap-2 text-xl font-bold mb-4 text-white">
              <Info className="w-5 h-5 text-blue-500" />
              Overview
            </h3>
            <p className="text-zinc-400 text-lg leading-relaxed max-w-4xl">
              {item.overview || "No overview available for this item."}
            </p>
          </section>

          {/* Cast Placeholder */}
          <section className="mt-4">
            <h3 className="flex items-center gap-2 text-xl font-bold mb-6 text-white">
              <Users className="w-5 h-5 text-purple-500" />
              Top Cast
            </h3>
            <div className="flex flex-wrap gap-6">
               <p className="text-zinc-500 italic">Cast information currently being synchronized...</p>
            </div>
          </section>

          {/* Additional details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 border-t border-zinc-900 pt-8">
            <div>
              <h4 className="flex items-center gap-2 text-zinc-300 font-bold mb-4">
                <Tag className="w-4 h-4" />
                Content Rating
              </h4>
              <p className="text-zinc-500 bg-zinc-900/50 inline-block px-3 py-1 rounded border border-zinc-800">
                {(item as any).officialRating || 'Not Rated'}
              </p>
            </div>
            <div>
              <h4 className="flex items-center gap-2 text-zinc-300 font-bold mb-4">
                <Info className="w-4 h-4" />
                Media Type
              </h4>
              <p className="text-zinc-500 capitalize">
                {item.mediaType === 'tv' ? 'TV Series' : 'Movie'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MediaDetails;

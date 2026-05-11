'use client';

import React from 'react';
import Image from 'next/image';
import { MediaRequest } from '@/types/request';
import RequestStatus from './RequestStatus';
import { Calendar, Monitor, Film } from 'lucide-react';

interface RequestCardProps {
  request: MediaRequest;
}

const RequestCard: React.FC<RequestCardProps> = ({ request }) => {
  const getPosterUrl = (path: string) => {
    if (!path) return '/placeholder-poster.png';
    // Assuming path is a relative path from TMDB or a full URL
    if (path.startsWith('http')) return path;
    return `https://image.tmdb.org/t/p/w500${path}`;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-all group flex flex-col h-full">
      <div className="relative aspect-[2/3] w-full">
        <Image
          src={getPosterUrl(request.posterPath || '')}
          alt={request.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <RequestStatus status={request.status} />
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-white font-bold text-lg mb-2 line-clamp-1">{request.title}</h3>
        
        <div className="space-y-2 mt-auto">
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            {request.mediaType === 'movie' ? (
              <Film className="w-4 h-4" />
            ) : (
              <Monitor className="w-4 h-4" />
            )}
            <span className="capitalize">{request.mediaType}</span>
          </div>

          <div className="flex items-center gap-2 text-zinc-500 text-xs">
            <Calendar className="w-4 h-4" />
            <span>Requested {new Date(request.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {request.status === 'available' && (
          <button className="mt-4 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors text-sm">
            Watch Now
          </button>
        )}
      </div>
    </div>
  );
};

export default RequestCard;

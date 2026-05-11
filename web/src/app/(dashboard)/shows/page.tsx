'use client';

import { useLibrary } from '@/hooks/useLibrary';
import MediaGrid from '@/components/media/MediaGrid';
import MediaCard from '@/components/media/MediaCard';
import { Tv, Loader2 } from 'lucide-react';

export default function ShowsPage() {
  const { shows, isLoading, error } = useLibrary();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        <p className="text-gray-400 font-medium animate-pulse">Loading TV Shows...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="p-4 bg-red-500/10 rounded-full mb-4">
          <Tv className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Failed to load shows</h2>
        <p className="text-gray-400 max-w-md">There was an error connecting to the media server. Please check your connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-end gap-4">
        <div className="p-3 bg-purple-600/10 rounded-2xl">
          <Tv className="w-8 h-8 text-purple-500" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">TV Shows</h1>
          <p className="text-gray-400 font-medium">{shows?.length || 0} items in your library</p>
        </div>
      </div>

      {!shows || shows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[#111] rounded-3xl border border-white/5 border-dashed">
          <Tv className="w-12 h-12 text-gray-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-400">No shows found</h3>
          <p className="text-gray-500">Try requesting some shows to get started!</p>
        </div>
      ) : (
        <MediaGrid>
          {shows.map((show) => (
            <MediaCard key={show.id} item={show} />
          ))}
        </MediaGrid>
      )}
    </div>
  );
}

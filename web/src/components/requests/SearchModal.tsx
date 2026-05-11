'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2, Plus, Film, Monitor } from 'lucide-react';
import Image from 'next/image';

interface SearchResult {
  id: number;
  title: string;
  mediaType: 'movie' | 'tv';
  posterPath: string;
  releaseDate?: string;
  overview?: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (query.trim().length > 2) {
        setIsLoading(true);
        try {
          // Mock search call to Jellyseerr/TMDB API route
          const response = await fetch(`/api/requests/search?q=${encodeURIComponent(query)}`);
          const data = await response.json();
          setResults(data.results || []);
        } catch (error) {
          console.error('Search failed:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleRequest = async (item: SearchResult) => {
    try {
      // Mock request call
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalId: item.id,
          mediaType: item.mediaType,
          title: item.title,
          posterPath: item.posterPath,
        }),
      });

      if (response.ok) {
        alert(`Requested: ${item.title}`);
      } else {
        const error = await response.json();
        alert(error.message || 'Request failed');
      }
    } catch (error) {
      console.error('Request failed:', error);
      alert('Failed to submit request');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <div className="relative flex-grow mr-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search for movies or TV shows..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-zinc-800 text-white pl-10 pr-4 py-3 rounded-xl border border-zinc-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Results */}
            <div className="flex-grow overflow-y-auto p-4 custom-scrollbar">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                  <Loader2 className="w-10 h-10 animate-spin mb-4" />
                  <p>Searching the archives...</p>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-4">
                  {results.map((item) => (
                    <motion.div
                      key={`${item.source}-${item.id}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => {
                        const isLocal = (item as any).source === 'local';
                        window.location.href = `/watch/${item.id}${!isLocal ? `?type=online&mediaType=${item.mediaType}` : ''}`;
                      }}
                      className="flex gap-4 p-3 bg-zinc-800/40 border border-zinc-800/60 rounded-xl hover:bg-zinc-800/60 transition-colors group cursor-pointer"
                    >
                      <div className="relative w-20 aspect-[2/3] rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={item.posterPath ? (item.posterPath.startsWith('http') ? item.posterPath : item.posterPath) : '/placeholder-poster.png'}
                          alt={item.title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="flex-grow flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-1">
                          {(item as any).source === 'local' ? (
                             <span className="text-[10px] px-1.5 py-0.5 bg-green-500/20 text-green-400 border border-green-500/20 rounded font-black uppercase tracking-tighter">In Library</span>
                          ) : (
                             <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded font-black uppercase tracking-tighter">Online</span>
                          )}
                          <span className="text-[10px] uppercase font-black text-zinc-500 tracking-wider">{item.mediaType}</span>
                        </div>
                        <h4 className="text-white font-bold leading-tight group-hover:text-soniplex-accent transition-colors">{item.title}</h4>
                        <p className="text-zinc-500 text-xs mt-1">
                          {item.releaseDate ? (item.releaseDate.length > 4 ? new Date(item.releaseDate).getFullYear() : item.releaseDate) : 'N/A'}
                        </p>
                      </div>
                      <div className="flex items-center px-2 gap-2" onClick={(e) => e.stopPropagation()}>
                        {(item as any).source !== 'local' && (
                          <button
                            onClick={() => handleRequest(item)}
                            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-lg transition-all"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Request</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const isLocal = (item as any).source === 'local';
                            window.location.href = `/watch/${item.id}${!isLocal ? `?type=online&mediaType=${item.mediaType}` : ''}`;
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-soniplex-accent hover:bg-soniplex-accent-dim text-black text-xs font-bold rounded-lg transition-all"
                        >
                          <Play className="w-4 h-4" fill="currentColor" />
                          <span>Watch</span>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : query.length > 2 ? (
                <div className="py-20 text-center text-zinc-500">
                  <p>No results found for "{query}"</p>
                </div>
              ) : (
                <div className="py-20 text-center text-zinc-500">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Type at least 3 characters to search</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-zinc-950/50 border-t border-zinc-800 text-center">
              <p className="text-[10px] text-zinc-600 uppercase tracking-[0.2em]">Powered by Jellyseerr & TMDB</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;

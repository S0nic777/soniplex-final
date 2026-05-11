'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Loader2, Plus, Play, Info, Sparkles, Globe, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

function SearchResults() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [requestingId, setRequestingId] = useState<any>(null);

  const performSearch = async (searchTerm: string) => {
    if (searchTerm.length < 2) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await axios.get(`/api/requests/search?q=${encodeURIComponent(searchTerm)}`);
      setResults(res.data.results || []);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  // Debounced search for manual typing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query !== initialQuery) {
        performSearch(query);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query, initialQuery]);

  const handleRequest = async (item: any) => {
    setRequestingId(item.id);
    try {
      await axios.post('/api/requests', {
        tmdbId: parseInt(item.id),
        mediaType: item.mediaType,
        title: item.title,
        posterPath: item.posterPath
      });
      alert(`Requested: ${item.title}`);
    } catch (err) {
      alert('Request failed. It might already be in progress.');
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. SEARCH HEADER */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
          <Search className="w-6 h-6 text-zinc-500" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full pl-16 pr-6 py-6 bg-white/[0.02] border border-white/5 rounded-[32px] text-white text-xl placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-soniplex-accent/20 focus:border-soniplex-accent/30 transition-all shadow-2xl"
          placeholder="Search the global cloud and your library..."
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-8 flex items-center">
            <Loader2 className="w-6 h-6 text-soniplex-accent animate-spin" />
          </div>
        )}
      </div>

      {/* 2. RESULTS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
        <AnimatePresence mode="popLayout">
          {results.map((item) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={`${item.source}-${item.id}`}
              className="group relative bg-zinc-900/40 rounded-[32px] border border-white/5 overflow-hidden hover:border-soniplex-accent/30 transition-all duration-500"
            >
              {/* Image Section */}
              <div className="aspect-[2/3] relative overflow-hidden">
                <Image
                  src={item.posterPath || '/placeholder.png'}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                  unoptimized
                />
                
                {/* Source Badge */}
                <div className="absolute top-4 left-4 z-10 flex gap-2">
                  {item.source === 'local' ? (
                    <span className="flex items-center gap-1 px-3 py-1 bg-green-500 text-black text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                      <ShieldCheck size={10} fill="currentColor" /> In Library
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                      <Globe size={10} /> Global Cloud
                    </span>
                  )}
                </div>

                {/* Overlay Controls */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 gap-3">
                   <button 
                     onClick={() => window.location.href = `/watch/${item.id}${item.source !== 'local' ? `?type=online&mediaType=${item.mediaType}` : ''}`}
                     className="w-full py-3 bg-soniplex-accent text-black font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 hover:scale-105 transition-transform"
                   >
                     <Play size={14} fill="currentColor" /> Watch Now
                   </button>
                   
                   {item.source !== 'local' && (
                      <button 
                        disabled={requestingId === item.id}
                        onClick={() => handleRequest(item)}
                        className="w-full py-3 bg-white/10 backdrop-blur-md text-white font-black text-xs uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
                      >
                        {requestingId === item.id ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                        Request File
                      </button>
                   )}
                </div>
              </div>

              {/* Text Info */}
              <div className="p-5">
                <h3 className="font-black text-white text-sm line-clamp-1 group-hover:text-soniplex-accent transition-colors uppercase tracking-tight">{item.title}</h3>
                <div className="flex items-center gap-3 mt-1.5">
                   <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{item.mediaType}</span>
                   <span className="w-1 h-1 bg-zinc-800 rounded-full" />
                   <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                     {item.releaseDate ? (item.releaseDate.length > 4 ? new Date(item.releaseDate).getFullYear() : item.releaseDate) : 'N/A'}
                   </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 3. EMPTY STATES */}
      {!isLoading && results.length === 0 && (
        <div className="text-center py-40 bg-white/[0.01] rounded-[60px] border border-dashed border-white/5">
           <div className="inline-block p-10 bg-soniplex-accent/5 rounded-full mb-8">
              <Sparkles className="w-16 h-16 text-soniplex-accent/20" />
           </div>
           <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Universal Discovery</h2>
           <p className="text-zinc-500 mt-4 max-w-md mx-auto font-medium">
             Type anything above to search across the entire global movie database and your local library simultaneously.
           </p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <Suspense fallback={<div className="text-center py-20 text-zinc-500 uppercase font-black tracking-widest animate-pulse">Syncing Global Index...</div>}>
        <SearchResults />
      </Suspense>
    </div>
  );
}

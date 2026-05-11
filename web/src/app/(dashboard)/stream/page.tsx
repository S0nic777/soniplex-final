'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { Maximize2, Play, Plus, Trash2, Loader2, Zap, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

function StreamContent() {
  const searchParams = useSearchParams();
  const [magnetLink, setMagnetLink] = useState('');
  const [activeTorrents, setActiveTorrents] = useState<any[]>([]);
  const [playingMagnet, setPlayingMagnet] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Handle auto-stream or auto-search from query param
  useEffect(() => {
    const magnet = searchParams.get('magnet');
    const magnetSearch = searchParams.get('magnet_search');

    if (magnet) {
      const newTorrent = { 
        hash: 'auto-' + Math.random().toString(36).substring(2, 9), 
        title: 'Instant Stream: ' + decodeURIComponent(magnet).substring(0, 30) + '...',
        magnet: decodeURIComponent(magnet),
        status: 'Streaming',
        peers: 'TorrServer',
        speed: 'Direct'
      };
      setActiveTorrents(prev => [newTorrent, ...prev]);
      setPlayingMagnet(decodeURIComponent(magnet));
    } else if (magnetSearch) {
      setMagnetLink(decodeURIComponent(magnetSearch));
      // Optionally trigger search automatically
      triggerSearch(decodeURIComponent(magnetSearch));
    }
  }, [searchParams]);

  const triggerSearch = async (query: string) => {
    setIsSearching(true);
    try {
      const res = await fetch(`/api/prowlarr/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        // Automatically add the best magnet (top result)
        const best = data[0];
        const newTorrent = { 
          hash: 'search-' + Math.random().toString(36).substring(2, 9), 
          title: best.title,
          magnet: best.magnet,
          status: 'Ready',
          peers: `${best.seeders} Seeds`,
          speed: 'Auto-Found'
        };
        setActiveTorrents(prev => [newTorrent, ...prev]);
        setPlayingMagnet(best.magnet);
      }
    } catch (err) {
      console.error('Auto search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddMagnet = () => {
    if (!magnetLink) return;
    
    const newTorrent = { 
      hash: Math.random().toString(36), 
      title: 'Direct Stream: ' + magnetLink.substring(0, 30) + '...',
      magnet: magnetLink,
      status: 'Ready',
      peers: 'TorrServer',
      speed: 'Direct'
    };
    
    setActiveTorrents([newTorrent, ...activeTorrents]);
    setMagnetLink('');
  };
  
  const removeTorrent = (hash: string) => {
    setActiveTorrents(activeTorrents.filter(t => t.hash !== hash));
    if (playingMagnet && activeTorrents.find(t => t.hash === hash)?.magnet === playingMagnet) {
      setPlayingMagnet(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-end gap-4">
        <div className="p-3 bg-soniplex-accent/10 rounded-2xl">
          <Zap className="w-8 h-8 text-soniplex-accent" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Instant Stream</h1>
          <p className="text-soniplex-text-secondary font-medium">Paste a magnet link to watch instantly without downloading to disk.</p>
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-soniplex-surface border border-soniplex-border rounded-3xl p-8 space-y-4">
        <h3 className="text-xl font-bold text-white">Paste Magnet Link</h3>
        <div className="flex gap-4">
          <input 
            type="text" 
            value={magnetLink}
            onChange={(e) => setMagnetLink(e.target.value)}
            placeholder="magnet:?xt=urn:btih:..."
            className="flex-1 bg-zinc-900 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-soniplex-accent/50 transition-all font-mono text-sm"
          />
          <button 
            onClick={handleAddMagnet}
            disabled={!magnetLink}
            className="bg-soniplex-accent hover:bg-soniplex-accent-dim disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-8 rounded-2xl transition-all flex items-center gap-2 whitespace-nowrap"
          >
            <Plus size={20} />
            Add Stream
          </button>
        </div>
        <p className="text-xs text-soniplex-text-secondary italic">
          * Powered by TorrServer at http://localhost:8090. Data is cached in RAM.
        </p>
      </div>
      
      {/* Video Player Section */}
      {playingMagnet && (
        <div className="bg-black border border-soniplex-border rounded-3xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button 
              onClick={() => setPlayingMagnet(null)}
              className="bg-black/50 hover:bg-red-500/80 text-white p-2 rounded-full backdrop-blur transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          <video 
            controls 
            autoPlay 
            className="w-full h-auto aspect-video"
            src={`http://localhost:8090/stream?link=${encodeURIComponent(playingMagnet)}&index=0&play`}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {/* Active Streams */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Active Streams</h2>
        
        {activeTorrents.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {activeTorrents.map((torrent) => (
              <div key={torrent.hash} className={`bg-soniplex-surface border ${playingMagnet === torrent.magnet ? 'border-soniplex-accent' : 'border-soniplex-border'} rounded-2xl p-6 flex items-center justify-between group hover:border-soniplex-accent/50 transition-all`}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-soniplex-accent/10 rounded-xl flex items-center justify-center text-soniplex-accent">
                    <Play size={24} fill="currentColor" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold truncate max-w-md">{torrent.title}</h4>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs text-soniplex-accent font-medium">{torrent.status}</span>
                      <span className="text-xs text-soniplex-text-secondary">{torrent.peers}</span>
                      <span className="text-xs text-soniplex-text-secondary">{torrent.speed}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setPlayingMagnet(torrent.magnet)}
                    className="bg-white text-black font-bold px-6 py-2 rounded-xl hover:scale-105 transition-transform flex items-center gap-2"
                  >
                    <Play size={16} fill="currentColor" />
                    Watch Now
                  </button>
                  <button 
                    onClick={() => removeTorrent(torrent.hash)}
                    className="p-2 text-zinc-500 hover:text-soniplex-error transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500 text-center px-4">
            <Maximize2 className="w-12 h-12 mb-4 opacity-20" />
            <h3 className="text-lg font-semibold text-zinc-400">No active streams</h3>
            <p className="max-w-xs">Paste a magnet link above to start an instant stream.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default function StreamPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-zinc-500">Loading Stream Interface...</div>}>
      <StreamContent />
    </Suspense>
  );
}

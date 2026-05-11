'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useMediaDetails, useSeasons, useEpisodes } from '@/hooks/useLibrary';
import VideoPlayer from '@/components/media/VideoPlayer';
import MediaDetails from '@/components/media/MediaDetails';
import { Loader2, AlertCircle, Play, Download, Star, Calendar, Clock, Info, X, Zap, MonitorPlay } from 'lucide-react';
import axios from 'axios';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

export default function WatchPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const isOnline = searchParams.get('type') === 'online';
  const mediaType = searchParams.get('mediaType') || 'movie';
  
  const { item: localItem, isLoading: itemLoading } = useMediaDetails(isOnline ? '' : id as string);
  const [onlineItem, setOnlineItem] = useState<any>(null);
  const [isFetchingOnline, setIsFetchingOnline] = useState(isOnline);
  
  const [activeEpisode, setActiveEpisode] = useState<any>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);
  const [playableId, setPlayableId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [magnets, setMagnets] = useState<any[]>([]);
  const [isSearchingMagnets, setIsSearchingMagnets] = useState(false);
  const [showMagnetSelector, setShowMagnetSelector] = useState(false);
  const [streamingUrl, setStreamingUrl] = useState<string | null>(null);
  const [currentMagnet, setCurrentMagnet] = useState<string | null>(null);
  const [bufferStatus, setBufferStatus] = useState<any>(null);
  const [resolverError, setResolverError] = useState<string | null>(null);

  const statsInterval = useRef<NodeJS.Timeout | null>(null);

  // 1. Metadata Sync
  useEffect(() => {
    if (isOnline) {
      const fetchDetails = async () => {
        try {
          const res = await axios.get(`/api/discover/details/${mediaType}/${id}`);
          setOnlineItem(res.data);
        } catch (err) { console.error(err); } 
        finally { setIsFetchingOnline(false); }
      };
      fetchDetails();
    }
  }, [id, isOnline, mediaType]);

  const item = isOnline ? onlineItem : localItem;
  const isSeries = item?.mediaType === 'tv' || (item as any)?.Type === 'Series';

  const { seasons: localSeasons } = useSeasons(isSeries && !isOnline ? item?.id : '');
  const seasons = isOnline ? (item?.seasons || []) : localSeasons;

  // Use local or online episodes based on context
  const [onlineEpisodes, setOnlineEpisodes] = useState<any[]>([]);
  const [isFetchingEpisodes, setIsFetchingEpisodes] = useState(false);
  const { episodes: localEpisodes, isLoading: episodesLoading } = useEpisodes(!isOnline && item?.id ? item.id : '', !isOnline && selectedSeasonId ? selectedSeasonId : '');

  const episodes = isOnline ? onlineEpisodes : localEpisodes;

  // Fetch online episodes when season changes
  useEffect(() => {
    if (isOnline && isSeries && selectedSeasonId && item?.id) {
      setIsFetchingEpisodes(true);
      const targetSeason = seasons.find((s: any) => s.Id === selectedSeasonId);
      if (targetSeason) {
        axios.get(`/api/discover/season/${item.id}/${targetSeason.seasonNumber}`)
          .then(res => setOnlineEpisodes(res.data))
          .catch(err => console.error(err))
          .finally(() => setIsFetchingEpisodes(false));
      }
    }
  }, [selectedSeasonId, isOnline, isSeries, item?.id, seasons]);

  useEffect(() => {
    if (!item) return;
    if (item.mediaType === 'movie') {
      if (playableId !== item.id) {
        setActiveEpisode({ id: item.id, Name: item.title });
        setPlayableId(item.id);
      }
    } else if (isSeries && seasons && seasons.length > 0 && !selectedSeasonId) {
      setSelectedSeasonId(seasons[0].Id);
    }
  }, [item?.id, item?.mediaType, item?.title, isSeries, seasons?.length, selectedSeasonId, playableId]);

  // 2. Buffer Monitoring Logic
  useEffect(() => {
    if (currentMagnet && isPlaying) {
      statsInterval.current = setInterval(async () => {
        try {
          const res = await axios.post('/api/torrent/stats', { link: currentMagnet });
          setBufferStatus(res.data);
        } catch (err) { /* ignore */ }
      }, 4000);
    } else {
      if (statsInterval.current) clearInterval(statsInterval.current);
      setBufferStatus(null);
    }
    return () => { if (statsInterval.current) clearInterval(statsInterval.current); };
  }, [currentMagnet, isPlaying]);

  const handleWatchClick = async () => {
    if (!isOnline) {
       const videoId = activeEpisode?.Id || item?.id;
       setStreamingUrl(`/api/jellyfin/Videos/${videoId}/master.m3u8?MediaSourceId=${videoId}`);
       setIsPlaying(true);
       return;
    }
    setIsSearchingMagnets(true);
    setShowMagnetSelector(true);
    try {
      let query = item?.title || '';
      if (isSeries && activeEpisode) {
         const targetSeason = seasons.find((s: any) => s.Id === selectedSeasonId);
         const sNum = targetSeason?.seasonNumber || 1;
         const eNum = activeEpisode.IndexNumber || 1;
         const formattedSeason = sNum.toString().padStart(2, '0');
         const formattedEpisode = eNum.toString().padStart(2, '0');
         query = `${query} S${formattedSeason}E${formattedEpisode}`;
      }

      const res = await fetch(`/api/prowlarr/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (Array.isArray(data)) setMagnets(data);
      else setMagnets([]);
    } catch (err) { setMagnets([]); } 
    finally { setIsSearchingMagnets(false); }
  };

  const handleDownload = async () => {
    if (!isOnline) {
       if (playableId) window.open(`/api/jellyfin/Items/${playableId}/Download`, '_blank');
       return;
    }
    if (!currentMagnet) {
       setShowMagnetSelector(true);
       handleWatchClick();
       return;
    }
    window.location.href = currentMagnet;
  };

  const startTorrentStream = async (magnet: string, forceDownload = false) => {
     setCurrentMagnet(magnet);
     if (forceDownload) {
        setShowMagnetSelector(false);
        window.location.href = magnet;
        return;
     }
     
     setIsPlaying(true);
     setShowMagnetSelector(false);
     try {
       const res = await axios.post('/api/torrent/resolve', { link: magnet });
       if (res.data.streamUrl) {
          // FIX 1: Direct-to-Engine URL (Bypasses Next.js API Sponge)
          setStreamingUrl(res.data.streamUrl);
       }
     } catch (err) { console.error("Stream Handoff Failed:", err); }
  };

  const openInVLC = () => {
    if (currentMagnet) {
      const vlcUrl = `vlc://http://localhost:8090/stream?link=${encodeURIComponent(currentMagnet)}&index=0&play`;
      window.location.href = vlcUrl;
    }
  };

  if (itemLoading || isFetchingOnline) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#020202]">
        <Loader2 className="animate-spin w-10 h-10 text-soniplex-accent mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">Syncing Quantum Link</p>
      </div>
    );
  }

  const bannerUrl = item?.backdropPath || item?.posterPath;
  const isFallback = item?.title === "Metadata Unavailable";

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <AnimatePresence mode="wait">
      {!isPlaying ? (
        <motion.section 
          key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="relative min-h-[75vh] w-full flex flex-col justify-end pb-16"
        >
          <div className="absolute inset-0 z-0">
            <Image src={bannerUrl || ''} alt="" fill className="object-cover opacity-50" priority unoptimized />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-transparent" />
          </div>

          <div className="relative z-10 container mx-auto px-6 md:px-12 lg:px-20 max-w-7xl">
            <div className="max-w-3xl space-y-6">
              <div className="flex items-center gap-3">
                <span className="bg-soniplex-accent text-black px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">{isOnline ? 'ONLINE' : 'PREMIUM'}</span>
                {isFallback && <span className="bg-red-500 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">OFFLINE MODE</span>}
              </div>

              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-8xl font-black tracking-tighter leading-tight">{item?.title}</motion.h1>

              {!isFallback && (
                <div className="flex items-center gap-6 text-sm font-bold text-zinc-400 uppercase tracking-widest">
                   <div className="flex items-center gap-1.5 text-green-500"><Star size={16} fill="currentColor" /> {item?.voteAverage?.toFixed(1) || '8.5'}</div>
                   <div>{item?.releaseDate ? new Date(item.releaseDate).getFullYear() : '2024'}</div>
                   <div className="px-2 py-0.5 border border-zinc-700 rounded text-[10px]">4K ULTRA HD</div>
                </div>
              )}

              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-lg text-zinc-300 font-medium leading-relaxed max-w-2xl">{item?.overview}</motion.p>

              <div className="flex flex-wrap gap-4 pt-4">
                <button onClick={handleWatchClick} className="bg-white text-black px-12 py-5 rounded-2xl font-black flex items-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-white/5 group">
                  <Play size={20} fill="black" />
                  <span>{isFallback ? 'SEARCH TORRENTS ANYWAY' : 'WATCH NOW'}</span>
                </button>
                <button onClick={handleDownload} className="bg-zinc-800/80 backdrop-blur-md px-10 py-5 rounded-2xl font-black flex items-center gap-3 hover:bg-zinc-700 transition-all text-sm">
                  <Download size={24} /> DOWNLOAD
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      ) : (
        <motion.section key="player" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[500] bg-black flex flex-col">

           <div className="flex-1 w-full h-full flex items-center justify-center bg-black relative">
              {isOnline && !streamingUrl ? (
                 <div className="flex flex-col items-center gap-6">
                    <div className="relative">
                       <div className="w-24 h-24 rounded-full border-4 border-white/5 border-t-soniplex-accent animate-spin" />
                    </div>
                    <div className="text-center">
                       <p className="font-black uppercase tracking-widest text-sm">Resolving Magnet Link</p>
                       <p className="text-zinc-600 text-[10px] mt-2 font-bold uppercase tracking-tighter">Connecting to TorrServer swarm...</p>
                    </div>
                 </div>
              ) : (
                <div className="w-full h-full overflow-hidden">
                   <VideoPlayer
                      itemId={playableId || 'online'}
                      title={activeEpisode?.Name || item?.title || ''}
                      posterUrl={item?.posterPath}
                      streamUrl={streamingUrl!}
                      onClose={() => { setIsPlaying(false); setStreamingUrl(null); setCurrentMagnet(null); }}
                    />
                </div>
              )}
           </div>
        </motion.section>
      )}
      </AnimatePresence>

      {!isPlaying && isSeries && (
        <div className="container mx-auto px-6 md:px-12 lg:px-20 max-w-7xl py-20 space-y-12">
           <div className="flex items-center justify-between border-b border-white/5 pb-8">
              <h2 className="text-4xl font-black tracking-tighter uppercase">Episodes</h2>
              <div className="flex gap-2">
                 {seasons.map((s: any) => (
                    <button key={s.Id} onClick={() => setSelectedSeasonId(s.Id)} className={`px-8 py-3 rounded-xl font-bold text-xs uppercase transition-all ${selectedSeasonId === s.Id ? 'bg-white text-black scale-105' : 'bg-zinc-900 text-zinc-500 hover:text-white'}`}>{s.Name}</button>
                 ))}
              </div>
           </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {episodes.map((ep: any) => {
                 const epImage = ep.ImageTags?.Primary?.startsWith('http') 
                   ? ep.ImageTags.Primary 
                   : (ep.ImageTags?.Primary ? `/api/jellyfin/Items/${ep.Id}/Images/Primary?quality=60` : bannerUrl);
                 return (
                   <div key={ep.Id} onClick={() => { setActiveEpisode(ep); setPlayableId(ep.Id); if(!isOnline) setStreamingUrl(`/api/jellyfin/Videos/${ep.Id}/master.m3u8?MediaSourceId=${ep.Id}`); setIsPlaying(true); if(isOnline) handleWatchClick(); }} className="group cursor-pointer space-y-4">
                      <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/5 bg-zinc-900 shadow-2xl">
                         <Image src={epImage || ''} alt="" fill className="object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" unoptimized />
                         <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20"><Play size={32} fill="white" /></div>
                      </div>
                      <h4 className="font-black text-lg group-hover:text-soniplex-accent transition-colors truncate">EP {ep.IndexNumber}. {ep.Name}</h4>
                   </div>
                 );
              })}
           </div>
        </div>
      )}

      <AnimatePresence>
        {showMagnetSelector && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[600] flex items-center justify-center bg-black/95 backdrop-blur-xl p-6">
             <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-[#111] w-full max-w-3xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5 flex justify-between items-center bg-gradient-to-b from-white/5 to-transparent">
                   <div>
                      <h2 className="text-3xl font-black tracking-tight uppercase">Stream Selection</h2>
                      <p className="text-zinc-500 text-xs font-bold mt-1 uppercase tracking-widest">Optimized Torrent Cloud</p>
                   </div>
                   <button onClick={() => setShowMagnetSelector(false)} className="p-4 bg-zinc-900 rounded-full text-zinc-500 hover:text-white transition-all"><X /></button>
                </div>
                <div className="p-6 max-h-[50vh] overflow-y-auto space-y-3 custom-scrollbar">
                   {isSearchingMagnets ? (
                      <div className="py-24 flex flex-col items-center gap-6 text-soniplex-accent">
                         <Loader2 className="animate-spin w-12 h-12" />
                         <p className="text-xs font-black uppercase tracking-[0.4em] animate-pulse text-center px-12">Scraping Global Indexers for high-fidelity sources...</p>
                      </div>
                   ) : magnets.length === 0 ? (
                      <div className="py-24 flex flex-col items-center gap-4 text-zinc-600">
                         <AlertCircle className="w-12 h-12 opacity-20" />
                         <p className="text-xs font-black uppercase tracking-widest">No streamable sources found</p>
                         <button onClick={handleWatchClick} className="mt-2 text-soniplex-accent text-[10px] font-black uppercase tracking-widest border-b border-soniplex-accent/30 pb-1">Retry Search</button>
                      </div>
                   ) : magnets.map((m, i) => (
                      <div key={i} className="flex items-center justify-between p-6 bg-white/[0.03] rounded-[32px] border border-white/5 hover:border-soniplex-accent transition-all group">
                         <div className="min-w-0 pr-6 text-left">
                            <p className="font-black text-sm truncate uppercase tracking-tighter text-white group-hover:text-soniplex-accent transition-colors">{m.title}</p>
                            <div className="flex gap-4 mt-1 text-[10px] font-black tracking-widest opacity-60">
                               <span>{Math.round(m.size/1024/1024/1024*100)/100} GB</span>
                               <span className={m.seeders > 10 ? 'text-green-500' : ''}>{m.seeders} SEEDS</span>
                               <span className="uppercase">{m.indexer}</span>
                            </div>
                         </div>
                         <div className="flex gap-2">
                            <button onClick={() => startTorrentStream(m.magnet, true)} className="p-4 bg-white/5 hover:bg-green-500 hover:text-black rounded-2xl transition-all" title="Download to Device"><Download size={20} /></button>
                            <button onClick={() => startTorrentStream(m.magnet)} className="p-4 bg-soniplex-accent text-black rounded-2xl transition-all" title="Stream in Browser"><Play size={20} fill="currentColor" /></button>
                         </div>
                      </div>
                   ))}
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

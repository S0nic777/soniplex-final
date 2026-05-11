'use client';

import React, { useState, useEffect } from 'react';
import { useAudioPlayer } from '@/context/AudioPlayerContext';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, 
  Repeat, Shuffle, Mic2, ListMusic, ChevronUp,
  Gauge, Timer
} from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

export const SpotifyPlayer: React.FC = () => {
  const { 
    currentTrack, isPlaying, progress, duration, 
    play, pause, next, previous, seek 
  } = useAudioPlayer();

  const [isExpanded, setIsExpanded] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [volume, setVolume] = useState(0.8);

  if (!currentTrack) return null;

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {/* Expanded Full-screen Player */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-zinc-950 z-[150] flex flex-col p-8 md:p-12 overflow-hidden"
          >
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-soniplex-accent/20 to-black pointer-events-none" />
            
            <button 
              onClick={() => setIsExpanded(false)}
              className="absolute top-8 left-8 text-zinc-400 hover:text-white transition-colors"
            >
              <ChevronUp className="rotate-180 w-8 h-8" />
            </button>

            <div className="relative z-10 flex-1 flex flex-col md:flex-row items-center justify-center gap-12 max-w-6xl mx-auto w-full">
              {/* Cover Art */}
              <div className="relative aspect-square w-full max-w-[400px] shadow-2xl rounded-2xl overflow-hidden group">
                <Image 
                  src={currentTrack.coverArtUrl} 
                  alt={currentTrack.title} 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  unoptimized
                />
              </div>

              {/* Info & Controls */}
              <div className="flex-1 w-full space-y-8">
                <div>
                  <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-2 tracking-tighter">
                    {currentTrack.title}
                  </h1>
                  <p className="text-soniplex-accent text-xl md:text-2xl font-medium">
                    {currentTrack.artist}
                  </p>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    value={progress}
                    onChange={(e) => seek(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                  />
                  <div className="flex justify-between text-xs font-mono text-zinc-500">
                    <span>{formatTime(progress)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Main Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-8">
                    <button onClick={previous} className="text-zinc-400 hover:text-white transition-colors"><SkipBack size={32} /></button>
                    <button 
                      onClick={isPlaying ? pause : () => play()}
                      className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
                    >
                      {isPlaying ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}
                    </button>
                    <button onClick={next} className="text-zinc-400 hover:text-white transition-colors"><SkipForward size={32} /></button>
                  </div>

                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        const speeds = [0.5, 1, 1.25, 1.5, 2, 3];
                        const nextSpeed = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
                        setPlaybackSpeed(nextSpeed);
                      }}
                      className="flex items-center gap-2 text-sm font-bold bg-white/5 px-4 py-2 rounded-full hover:bg-white/10 transition-colors"
                    >
                      <Gauge size={16} /> {playbackSpeed}x
                    </button>
                    <button 
                      onClick={() => setShowLyrics(!showLyrics)}
                      className={`p-3 rounded-full transition-colors ${showLyrics ? 'bg-soniplex-accent text-black' : 'bg-white/5 text-white hover:bg-white/10'}`}
                    >
                      <Mic2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini Bottom Player (Spotify Style) */}
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-black/80 backdrop-blur-2xl border-t border-white/5 flex items-center px-4 md:px-6 z-[100] group">
        {/* Info */}
        <div className="flex items-center gap-4 w-full md:w-1/3 min-w-0" onClick={() => setIsExpanded(true)}>
          <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 shadow-lg group-hover:scale-105 transition-transform cursor-pointer">
            <Image 
              src={currentTrack.coverArtUrl} 
              alt={currentTrack.title} 
              fill 
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="min-w-0 flex flex-col cursor-pointer">
            <h4 className="text-white font-bold text-sm truncate">{currentTrack.title}</h4>
            <p className="text-zinc-400 text-xs truncate">{currentTrack.artist}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="hidden md:flex flex-col items-center gap-2 flex-1 max-w-xl">
          <div className="flex items-center gap-6">
            <Shuffle size={16} className="text-zinc-500 hover:text-white transition-colors cursor-pointer" />
            <SkipBack size={20} fill="currentColor" onClick={previous} className="text-zinc-200 hover:text-white transition-colors cursor-pointer" />
            <button 
              onClick={isPlaying ? pause : () => play()}
              className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
            >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
            </button>
            <SkipForward size={20} fill="currentColor" onClick={next} className="text-zinc-200 hover:text-white transition-colors cursor-pointer" />
            <Repeat size={16} className="text-zinc-500 hover:text-white transition-colors cursor-pointer" />
          </div>
          
          <div className="flex items-center gap-3 w-full">
            <span className="text-[10px] text-zinc-500 w-8 text-right font-mono">{formatTime(progress)}</span>
            <div className="flex-1 h-1 bg-zinc-800 rounded-full relative group/progress">
              <div 
                className="absolute inset-y-0 left-0 bg-white group-hover/progress:bg-soniplex-accent rounded-full transition-colors"
                style={{ width: `${(progress / duration) * 100}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={progress}
                onChange={(e) => seek(parseFloat(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            <span className="text-[10px] text-zinc-500 w-8 font-mono">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center justify-end gap-4 w-1/3">
          <button className="text-zinc-400 hover:text-white transition-colors"><Mic2 size={18} /></button>
          <button className="text-zinc-400 hover:text-white transition-colors"><ListMusic size={18} /></button>
          <div className="flex items-center gap-2 w-24">
            <Volume2 size={18} className="text-zinc-400" />
            <input 
              type="range" 
              min={0} max={1} step={0.01} value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="flex-1 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-white" 
            />
          </div>
        </div>

        {/* Mobile Play Button */}
        <div className="md:hidden flex items-center gap-4 ml-auto">
          <button 
            onClick={isPlaying ? pause : () => play()}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
        </div>
      </div>
    </>
  );
};

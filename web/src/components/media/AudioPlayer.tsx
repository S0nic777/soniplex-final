'use client';

import React, { useState } from 'react';
import { useAudioPlayer } from '@/context/AudioPlayerContext';
import { Play, Pause, SkipBack, SkipForward, Volume2, ListMusic, Maximize2 } from 'lucide-react';
import Image from 'next/image';

export const AudioPlayer: React.FC = () => {
  const { 
    currentTrack, 
    isPlaying, 
    progress, 
    duration, 
    play, 
    pause, 
    next, 
    previous, 
    seek 
  } = useAudioPlayer();

  const [volume, setVolume] = useState(0.8);

  if (!currentTrack) return null;

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-zinc-950/90 backdrop-blur-lg border-t border-white/5 flex items-center px-6 z-[100] transition-transform translate-y-0">
      {/* Current Track Info */}
      <div className="flex items-center gap-4 w-1/3">
        <div className="relative w-14 h-14 rounded-md overflow-hidden bg-zinc-800 border border-white/10">
          <Image 
            src={currentTrack.coverArtUrl} 
            alt={currentTrack.title} 
            fill 
            className="object-cover"
            unoptimized
          />
        </div>
        <div className="flex flex-col min-w-0">
          <h4 className="text-white font-bold text-sm truncate">{currentTrack.title}</h4>
          <p className="text-zinc-400 text-xs truncate">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Controls & Progress */}
      <div className="flex flex-col items-center gap-2 flex-1 max-w-xl">
        <div className="flex items-center gap-6">
          <button onClick={previous} className="text-zinc-400 hover:text-white transition-colors">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={isPlaying ? pause : () => play()} 
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
          <button onClick={next} className="text-zinc-400 hover:text-white transition-colors">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
        
        <div className="flex items-center gap-3 w-full">
          <span className="text-[10px] text-zinc-500 w-10 text-right font-mono">
            {formatTime(progress)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={progress}
            onChange={handleSeek}
            className="flex-1 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-soniplex-accent"
          />
          <span className="text-[10px] text-zinc-500 w-10 font-mono">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right Controls (Volume, Queue, etc) */}
      <div className="flex items-center justify-end gap-4 w-1/3">
        <div className="flex items-center gap-2 w-32">
          <Volume2 size={18} className="text-zinc-400" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-1 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-zinc-400"
          />
        </div>
        <button className="text-zinc-400 hover:text-white transition-colors">
          <ListMusic size={18} />
        </button>
        <button className="text-zinc-400 hover:text-white transition-colors">
          <Maximize2 size={18} />
        </button>
      </div>
    </div>
  );
};

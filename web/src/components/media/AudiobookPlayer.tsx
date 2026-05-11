'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, RotateCw, SkipBack, SkipForward, X, List, Timer, Volume2 } from 'lucide-react';
import Image from 'next/image';

interface AudiobookPlayerProps {
  itemId: string;
  title: string;
  author: string;
  narrator?: string;
  coverUrl: string;
  chapters: any[];
  onClose: () => void;
}

export const AudiobookPlayer: React.FC<AudiobookPlayerProps> = ({
  itemId,
  title,
  author,
  narrator,
  coverUrl,
  chapters,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showChapters, setShowChapters] = useState(false);

  // Mock auto-save progress
  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying) {
        console.log('Saving progress to Audiobookshelf:', currentTime);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [isPlaying, currentTime]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/95 z-[200] flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
      <button 
        onClick={onClose}
        className="absolute top-8 right-8 text-zinc-400 hover:text-white transition-colors p-2 bg-white/5 rounded-full"
      >
        <X size={24} />
      </button>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left: Cover Art */}
        <div className="relative aspect-square w-full rounded-3xl overflow-hidden shadow-2xl border border-white/10">
          <Image 
            src={coverUrl} 
            alt={title} 
            fill 
            className="object-cover"
            unoptimized
          />
        </div>

        {/* Right: Controls */}
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-black text-white leading-tight mb-2">{title}</h1>
            <p className="text-soniplex-accent text-lg font-medium">{author}</p>
            {narrator && <p className="text-zinc-500 text-sm mt-1">Narrated by {narrator}</p>}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration || 3600 * 10)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={duration || 3600 * 10}
              value={currentTime}
              onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-soniplex-accent"
            />
          </div>

          <div className="flex flex-col items-center gap-8">
            <div className="flex items-center gap-8">
              <button className="text-zinc-400 hover:text-white transition-colors" onClick={() => setCurrentTime(Math.max(0, currentTime - 30))}>
                <RotateCcw size={28} />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-20 h-20 rounded-full bg-soniplex-accent text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-soniplex-accent/20"
              >
                {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
              </button>
              <button className="text-zinc-400 hover:text-white transition-colors" onClick={() => setCurrentTime(currentTime + 30)}>
                <RotateCw size={28} />
              </button>
            </div>

            <div className="flex items-center gap-6 w-full justify-between border-t border-white/5 pt-8">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    const speeds = [0.75, 1, 1.25, 1.5, 2];
                    const nextIndex = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
                    setPlaybackSpeed(speeds[nextIndex]);
                  }}
                  className="text-xs font-bold bg-zinc-900 text-zinc-400 px-3 py-1.5 rounded-lg hover:text-white transition-colors"
                >
                  {playbackSpeed}x
                </button>
                <button 
                  onClick={() => setShowChapters(!showChapters)}
                  className={`p-2 rounded-lg transition-colors ${showChapters ? 'bg-soniplex-accent text-black' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}
                >
                  <List size={20} />
                </button>
              </div>

              <div className="flex items-center gap-4 flex-1 max-w-[150px]">
                <Volume2 size={18} className="text-zinc-400" />
                <input type="range" className="flex-1 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-zinc-500" />
              </div>

              <button className="p-2 text-zinc-400 hover:text-white transition-colors">
                <Timer size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapters Overlay */}
      {showChapters && (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-zinc-900 border-l border-white/5 p-8 animate-in slide-in-from-right duration-300 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-white">Chapters</h3>
            <button onClick={() => setShowChapters(false)}><X size={20} /></button>
          </div>
          <div className="space-y-2">
            {chapters.map((chapter, i) => (
              <button 
                key={i} 
                className="w-full text-left p-3 rounded-xl hover:bg-white/5 text-sm text-zinc-400 hover:text-soniplex-accent transition-all flex justify-between items-center"
              >
                <span className="truncate">{chapter.title || `Chapter ${i + 1}`}</span>
                <span className="text-[10px] font-mono opacity-50">{formatTime(chapter.start)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

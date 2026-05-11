'use client';

import React, { useState } from 'react';
import { useDownloads } from '@/hooks/useDownloads';
import { 
  Download, 
  Clock, 
  Film, 
  Tv, 
  CheckCircle2, 
  AlertCircle,
  Pause,
  Play,
  XCircle,
  HardDrive
} from 'lucide-react';
import * as Progress from '@radix-ui/react-progress';

interface QueueItem {
  id: number;
  title: string;
  status: string;
  size: number;
  sizeleft: number;
  timeleft?: string;
  estimatedCompletionTime?: string;
  protocol: string;
  downloadId?: string;
}

export function DownloadQueue() {
  const { moviesQueue, showsQueue, isLoading, isError } = useDownloads();
  const [activeTab, setActiveTab] = useState<'movies' | 'shows'>('movies');

  const queue = activeTab === 'movies' ? (moviesQueue as any)?.records || [] : (showsQueue as any)?.records || [];

  if (isLoading) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div></div>;
  if (isError) return <div className="text-red-500 p-4 bg-red-500/10 rounded-lg">Error loading download queue</div>;

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getProgress = (total: number, left: number) => {
    if (total === 0) return 0;
    return Math.round(((total - left) / total) * 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg w-fit border border-zinc-800">
        <button
          onClick={() => setActiveTab('movies')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'movies' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Film className="h-4 w-4" />
          Movies
        </button>
        <button
          onClick={() => setActiveTab('shows')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'shows' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Tv className="h-4 w-4" />
          TV Shows
        </button>
      </div>

      <div className="grid gap-4">
        {queue.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 border-dashed rounded-xl p-12 text-center">
            <Download className="h-12 w-12 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-zinc-400 font-medium">No active downloads</h3>
            <p className="text-zinc-600 text-sm">Downloads will appear here when they start.</p>
          </div>
        ) : (
          queue.map((item: QueueItem) => {
            const progress = getProgress(item.size, item.sizeleft);
            return (
              <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium truncate">{item.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                      <span className="flex items-center gap-1 capitalize">
                        {item.status === 'downloading' ? (
                          <Download className="h-3 w-3 text-indigo-500" />
                        ) : item.status === 'paused' ? (
                          <Pause className="h-3 w-3 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        )}
                        {item.status}
                      </span>
                      <span className="flex items-center gap-1">
                        <HardDrive className="h-3 w-3" />
                        {formatSize(item.size)}
                      </span>
                      {item.timeleft && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {item.timeleft} left
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors">
                      <Pause className="h-4 w-4" />
                    </button>
                    <button className="p-2 hover:bg-zinc-800 rounded-lg text-rose-500 transition-colors">
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>{progress}% complete</span>
                    <span>{formatSize(item.size - item.sizeleft)} downloaded</span>
                  </div>
                  <Progress.Root className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <Progress.Indicator 
                      className="h-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </Progress.Root>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

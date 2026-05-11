'use client';

import React, { useEffect, useState } from 'react';
import { Download, HardDrive, ArrowDown, ArrowUp, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function DownloadsPage() {
  // Poll qBittorrent proxy every 2 seconds for live updates
  const { data: torrents, error, isLoading } = useSWR('/api/downloads', fetcher, {
    refreshInterval: 2000,
  });

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const getStatusIcon = (state: string) => {
    switch (state) {
      case 'downloading':
      case 'metaDL':
        return <Download className="w-5 h-5 text-blue-500 animate-pulse" />;
      case 'uploading':
        return <ArrowUp className="w-5 h-5 text-purple-500" />;
      case 'pausedDL':
      case 'pausedUP':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'stalledDL':
      case 'stalledUP':
        return <Clock className="w-5 h-5 text-gray-500" />;
      case 'error':
      case 'missingFiles':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default: // Complete, queued
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    }
  };

  const getStatusText = (state: string) => {
    const states: Record<string, string> = {
      downloading: 'Downloading',
      uploading: 'Seeding',
      pausedDL: 'Paused',
      pausedUP: 'Completed (Paused)',
      stalledDL: 'Stalled',
      stalledUP: 'Completed',
      checkingDL: 'Checking...',
      checkingUP: 'Checking...',
      error: 'Error',
      queuedDL: 'Queued',
      metaDL: 'Fetching Metadata',
    };
    return states[state] || state;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <Download className="w-8 h-8 animate-bounce text-indigo-500" />
          <p>Connecting to Download Client...</p>
        </div>
      </div>
    );
  }

  if (error || (torrents && torrents.error)) {
    return (
      <div className="p-8">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Download Client Offline</h2>
          <p className="text-red-400/80 max-w-md mx-auto">
            {torrents?.error || 'Could not connect to local qBittorrent. It might still be starting up in the background.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Active Downloads</h1>
        <p className="text-gray-400">Live monitoring of your local media acquisitions</p>
      </div>

      <div className="grid gap-4">
        {!torrents || torrents.length === 0 ? (
          <div className="text-center py-12 bg-[#111] rounded-2xl border border-white/5">
            <CheckCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300">All caught up!</h3>
            <p className="text-gray-500">No active downloads in the queue.</p>
          </div>
        ) : (
          torrents.map((torrent: any) => (
            <div 
              key={torrent.hash}
              className="bg-[#111] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-black/50 rounded-xl border border-white/5">
                    {getStatusIcon(torrent.state)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white truncate max-w-xl" title={torrent.name}>
                      {torrent.name}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <ArrowDown className="w-3 h-3 text-blue-400" />
                        {formatBytes(torrent.dlspeed)}/s
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <ArrowUp className="w-3 h-3 text-purple-400" />
                        {formatBytes(torrent.upspeed)}/s
                      </span>
                      <span>•</span>
                      <span className="text-blue-400 font-medium">{getStatusText(torrent.state)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {(torrent.progress * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatBytes(torrent.downloaded)} / {formatBytes(torrent.size)}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-black rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    torrent.progress === 1 ? 'bg-emerald-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${torrent.progress * 100}%` }}
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-600 bg-black/20 p-2 rounded-lg mt-2">
                <HardDrive className="w-3 h-3" />
                <span className="font-mono truncate">{torrent.save_path}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

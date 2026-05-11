"use client";

import React, { useEffect, useState } from 'react';
import { Minus, Square, X, Monitor } from 'lucide-react';

export function DesktopTitleBar() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    // Check if we are running in Electron
    if (typeof window !== 'undefined' && window.process && (window.process as any).type === 'renderer') {
      setIsDesktop(true);
    }
  }, []);

  if (!isDesktop) return null;

  const handleMinimize = () => {
    const { ipcRenderer } = window.require('electron');
    ipcRenderer.send('window-minimize');
  };

  const handleMaximize = () => {
    const { ipcRenderer } = window.require('electron');
    ipcRenderer.send('window-maximize');
  };

  const handleClose = () => {
    const { ipcRenderer } = window.require('electron');
    ipcRenderer.send('window-close');
  };

  return (
    <div className="h-8 bg-[#0a0a0a] flex items-center justify-between px-4 border-b border-white/5 select-none drag-region">
      <div className="flex items-center gap-2 pointer-events-none">
        <Monitor className="w-4 h-4 text-indigo-500" />
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Soniplex Desktop</span>
      </div>
      
      <div className="flex items-center no-drag">
        <button 
          onClick={handleMinimize}
          className="p-2 hover:bg-white/5 text-gray-500 hover:text-white transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button 
          onClick={handleMaximize}
          className="p-2 hover:bg-white/5 text-gray-500 hover:text-white transition-colors"
        >
          <Square className="w-3 h-3" />
        </button>
        <button 
          onClick={handleClose}
          className="p-2 hover:bg-red-500/80 text-gray-500 hover:text-white transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <style jsx global>{`
        .drag-region {
          -webkit-app-region: drag;
        }
        .no-drag {
          -webkit-app-region: no-drag;
        }
      `}</style>
    </div>
  );
}

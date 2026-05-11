'use client';

import React, { useEffect, useRef } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import '@videojs/themes/dist/city/index.css';
import '@videojs/http-streaming';
import { X } from 'lucide-react';

interface VideoPlayerProps {
  itemId?: string;
  streamUrl: string;
  posterUrl?: string;
  title?: string;
  onClose: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ streamUrl, posterUrl, title, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);

  const OPTIONS = {
    controls: true,
    autoplay: true,
    fluid: true,
    responsive: true,
    poster: posterUrl,
    playbackRates: [0.5, 1, 1.25, 1.5, 2],
    skipButtons: {
      forward: 10,
      backward: 10
    },
    controlBar: {
      children: [
        'playToggle',
        'skipBackward',
        'skipForward',
        'volumePanel',
        'currentTimeDisplay',
        'progressControl',
        'playbackRateMenuButton',
        'audioTrackButton',
        'subsCapsButton',
        'fullscreenToggle',
      ]
    }
  };

  useEffect(() => {
    if (!videoRef.current) return;

    const timer = setTimeout(() => {
      if (!videoRef.current) return;

      if (!playerRef.current) {
        const player = videojs(videoRef.current, OPTIONS);
        
        // Add title overlay
        if (title) {
          const titleOverlay = document.createElement('div');
          titleOverlay.className = 'vjs-title-overlay';
          titleOverlay.innerHTML = `<h2>${title}</h2>`;
          player.el().appendChild(titleOverlay);
        }

        playerRef.current = player;

        if (streamUrl) {
          player.src({ src: streamUrl, type: 'video/mp4' });
          player.play().catch(e => console.warn(e));
        }
      }
    }, 0);

    return () => {
      clearTimeout(timer);
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (playerRef.current && streamUrl) {
      playerRef.current.src({ src: streamUrl, type: 'video/mp4' });
    }
  }, [streamUrl]);

  return (
    <div className="relative w-full h-full bg-black group overflow-hidden">
      <div data-vjs-player className="w-full h-full">
        <video ref={videoRef} className="video-js vjs-big-play-centered vjs-theme-city" playsInline />
      </div>

      {/* Close Button overlay */}
      <div className="absolute top-8 left-8 z-[160] opacity-0 group-hover:opacity-100 transition-opacity">
         <button onClick={onClose} className="p-4 bg-black/40 hover:bg-white/10 backdrop-blur-2xl rounded-full border border-white/10 transition-all">
            <X size={24} />
         </button>
      </div>

      <style jsx global>{`
        .video-js {
          width: 100% !important;
          height: 100% !important;
        }
        .vjs-big-play-button { display: none !important; }
        .vjs-control-bar {
          background: linear-gradient(to top, rgba(0,0,0,0.9), transparent) !important;
          height: 100px !important;
          padding-bottom: 30px !important;
          border: none !important;
          z-index: 100 !important;
        }
        .vjs-play-progress { background-color: #facc15 !important; }
        .vjs-slider { background-color: rgba(255,255,255,0.05) !important; border-radius: 4px !important; }
        .vjs-load-progress div { background: rgba(255, 255, 255, 0.1) !important; }
        .vjs-title-overlay {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 10;
          color: white;
          font-weight: 900;
          font-size: 1.25rem;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};

export default VideoPlayer;

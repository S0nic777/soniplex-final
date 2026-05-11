'use client';

import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

interface DownloadButtonProps {
  itemId: string;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'icon' | 'full';
  className?: string;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({ 
  itemId, 
  title,
  size = 'md',
  variant = 'default',
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isLoading) return;

    setIsLoading(true);
    
    try {
      // Fetch the download URL from the server-side proxy
      // We use an API route to avoid exposing the Jellyfin API key on the client
      const response = await fetch(`/api/jellyfin/download/${itemId}`);
      const data = await response.json();

      if (!data.url) {
        throw new Error('Download URL not found');
      }

      // Create a hidden anchor tag and trigger download
      const link = document.createElement('a');
      link.href = data.url;
      link.setAttribute('download', ''); // Optional: Jellyfin handles filename
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // In a real app, you'd use a toast library like react-hot-toast or sonner
      console.log('Download started');
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to start download. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const iconClasses = "w-4 h-4";
  
  if (variant === 'icon') {
    return (
      <button
        onClick={handleDownload}
        disabled={isLoading}
        className={`p-2 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 transition-colors disabled:opacity-50 ${className}`}
        title="Download"
      >
        {isLoading ? <Loader2 className={`${iconClasses} animate-spin`} /> : <Download className={iconClasses} />}
      </button>
    );
  }

  if (variant === 'full') {
    return (
      <button
        onClick={handleDownload}
        disabled={isLoading}
        className={`flex items-center justify-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50 w-full ${className}`}
      >
        {isLoading ? <Loader2 className={`${iconClasses} animate-spin`} /> : <Download className={iconClasses} />}
        <span>{isLoading ? 'Preparing...' : 'Download Now'}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleDownload}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-md transition-colors disabled:opacity-50 ${className}`}
    >
      {isLoading ? <Loader2 className={`${iconClasses} animate-spin`} /> : <Download className={iconClasses} />}
      <span>{isLoading ? 'Downloading...' : 'Download'}</span>
    </button>
  );
};

export default DownloadButton;

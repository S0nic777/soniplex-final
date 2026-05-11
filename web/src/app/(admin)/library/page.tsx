'use client';
import { useState } from 'react';
import { RefreshCcw, FolderOpen, AlertCircle } from 'lucide-react';

export default function LibraryPage() {
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState('');

  const scanLibrary = async () => {
    setScanning(true);
    setMessage('');
    try {
      await fetch('/api/jellyfin/Library/Refresh', { method: 'POST' });
      setMessage('Library scan initiated successfully.');
    } catch (error) {
      setMessage('Failed to initiate library scan.');
    }
    setScanning(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-soniplex-text-primary mb-2">
            Library Management
          </h1>
          <p className="text-soniplex-text-secondary">
            Manage your media library and trigger manual scans.
          </p>
        </div>
        <button
          onClick={scanLibrary}
          disabled={scanning}
          className="flex items-center space-x-2 bg-soniplex-accent text-black font-semibold rounded-lg px-6 py-3 hover:bg-soniplex-accent-dim transition-colors disabled:opacity-50"
        >
          <RefreshCcw size={20} className={scanning ? 'animate-spin' : ''} />
          <span>{scanning ? 'Scanning...' : 'Scan Library'}</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-soniplex-elevated border border-soniplex-border rounded-lg text-soniplex-accent">
          {message}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-soniplex-surface border border-soniplex-border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FolderOpen className="text-soniplex-accent" size={24} />
            <h2 className="text-xl font-semibold text-soniplex-text-primary">
              Import Existing Media
            </h2>
          </div>
          <p className="text-soniplex-text-secondary mb-4">
            To import existing media, ensure your folders are structured correctly before scanning.
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-soniplex-text-primary mb-2">Movies Structure:</h3>
              <pre className="bg-soniplex-bg border border-soniplex-border rounded-lg p-3 text-sm text-soniplex-text-secondary font-mono">
                media/movies/
                ├── MovieName (Year)/
                │   └── MovieName (Year).mkv
              </pre>
            </div>
            <div>
              <h3 className="text-sm font-medium text-soniplex-text-primary mb-2">TV Shows Structure:</h3>
              <pre className="bg-soniplex-bg border border-soniplex-border rounded-lg p-3 text-sm text-soniplex-text-secondary font-mono">
                media/tv/
                ├── ShowName/
                │   ├── Season 01/
                │   │   ├── ShowName S01E01.mkv
                │   │   └── ShowName S01E02.mkv
              </pre>
            </div>
          </div>
        </div>

        <div className="bg-soniplex-surface border border-soniplex-border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertCircle className="text-soniplex-accent" size={24} />
            <h2 className="text-xl font-semibold text-soniplex-text-primary">
              Library Stats
            </h2>
          </div>
          <p className="text-soniplex-text-secondary mb-4">
            Current status of media available in Jellyfin.
          </p>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-soniplex-elevated rounded-lg">
              <span className="text-soniplex-text-secondary">Connected</span>
              <span className="text-soniplex-error font-medium">Offline (Docker)</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-soniplex-elevated rounded-lg">
              <span className="text-soniplex-text-secondary">Auto-scan</span>
              <span className="text-soniplex-text-primary font-medium">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

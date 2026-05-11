'use client';
import Link from 'next/link';
import { Bell, Search, Menu } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface TopbarProps {
  onMenuClick: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-24 border-b border-white/5 bg-[#050505]/80 backdrop-blur-2xl sticky top-0 z-40 flex items-center justify-between px-10">
      {/* 1. BRANDING (Far Left) */}
      <div className="flex items-center">
        <Link href="/home">
          <h1 className="font-black text-3xl text-white tracking-widest cursor-pointer hover:text-soniplex-accent transition-colors uppercase">
            SONIPLEX<span className="text-soniplex-accent">.</span>
          </h1>
        </Link>
      </div>

      {/* 2. SEARCH (Symmetric Center) */}
      <div className="hidden lg:flex flex-1 max-w-xl mx-20">
        <form onSubmit={handleSearch} className="relative w-full group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-soniplex-accent transition-colors" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search the cloud..."
            className="w-full bg-white/[0.03] border border-white/10 rounded-[24px] pl-16 pr-8 py-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-soniplex-accent/30 focus:bg-white/[0.05] transition-all"
          />
        </form>
      </div>

      {/* 3. UTILITIES (Far Right) */}
      <div className="flex items-center gap-6">
        <button className="p-4 text-zinc-600 hover:text-white transition-all relative group">
          <Bell size={24} />
          <span className="absolute top-4 right-4 w-2 h-2 bg-soniplex-accent rounded-full shadow-[0_0_10px_#facc15]"></span>
        </button>

        {/* REFINED HAMBURGER TOGGLE */}
        <button 
          onClick={onMenuClick} 
          className="p-4 bg-white/5 hover:bg-white/10 text-white rounded-[20px] border border-white/5 transition-all hover:scale-105 active:scale-95"
        >
           <Menu size={28} />
        </button>
      </div>
    </header>
  );
}

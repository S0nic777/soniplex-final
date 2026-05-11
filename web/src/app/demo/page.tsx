'use client';

import React from 'react';
import { 
  Play, Film, Tv, Book, Music, Zap, 
  Camera, FileText, LayoutDashboard, Search,
  Settings, User, Bell, ChevronRight, Star,
  Clock, Download, Sparkles, SkipBack, SkipForward, Mic2, Volume2
} from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import BookCard from '@/components/media/BookCard';
import MusicCard from '@/components/media/MusicCard';

// High-quality mock data for the demo
const MOCK_HERO = {
  title: "Jujutsu Kaisen 0",
  backdrop: "https://images.alphacoders.com/120/1201112.jpg",
  description: "Yuta Okkotsu is a high schooler who gains control of an extremely powerful Cursed Spirit and gets enrolled in the Tokyo Prefectural Jujutsu High School by Jujutsu Sorcerers.",
  year: 2021,
  rating: 8.5
};

const MOCK_MOVIES = [
  { id: '1', title: "Tron: Ares", year: 2025, img: "https://image.tmdb.org/t/p/w500/9O7mUunAORgy67oD1nH9stp0XnX.jpg" },
  { id: '2', title: "The Astronaut", year: 2025, img: "https://image.tmdb.org/t/p/w500/v999pZp9SZYvFJmYv9SdMOfpC96.jpg" },
  { id: '3', title: "Predator: Badlands", year: 2025, img: "https://image.tmdb.org/t/p/w500/k68979S6YvFJmYv9SdMOfpC96.jpg" },
  { id: '4', title: "28 Years Later", year: 2026, img: "https://image.tmdb.org/t/p/w500/8O7mUunAORgy67oD1nH9stp0XnX.jpg" }
];

const MOCK_BOOKS = [
  { id: 'b1', title: "Berserk Vol. 1", author: "Kentaro Miura", series: "Berserk", coverUrl: "https://m.media-amazon.com/images/I/91D0sn8kyfL.jpg", progress: 65 },
  { id: 'b2', title: "Project Hail Mary", author: "Andy Weir", series: "Standalone", coverUrl: "https://m.media-amazon.com/images/I/81XY69v66tL.jpg", progress: 20 }
];

const MOCK_MUSIC = [
  { id: 'm1', albumName: "Starboy", artistName: "The Weeknd", year: 2016, coverArtUrl: "https://m.media-amazon.com/images/I/81Mbg6OX6DL._SL1500_.jpg" },
  { id: 'm2', albumName: "After Hours", artistName: "The Weeknd", year: 2020, coverArtUrl: "https://upload.wikimedia.org/wikipedia/en/c/c1/The_Weeknd_-_After_Hours.png" }
];

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-soniplex-accent selection:text-black">
      {/* Sidebar (Mock) */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-zinc-900/50 backdrop-blur-xl border-r border-white/5 p-6 flex flex-col gap-8 z-50">
        <h1 className="text-2xl font-black tracking-tighter text-white">SONIPLEX<span className="text-soniplex-accent">.</span></h1>
        
        <nav className="space-y-1">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active />
          <NavItem icon={<Film size={20} />} label="Movies" />
          <NavItem icon={<Tv size={20} />} label="TV Shows" />
          <NavItem icon={<Zap size={20} />} label="Instant Stream" accent />
          <NavItem icon={<Book size={20} />} label="Books" />
          <NavItem icon={<Music size={20} />} label="Music" />
        </nav>

        <div className="mt-auto pt-8 border-t border-white/5 space-y-1">
          <p className="text-[10px] uppercase font-black text-zinc-500 mb-4 px-4 tracking-widest">Personal Space</p>
          <NavItem icon={<Camera size={20} />} label="Photos" />
          <NavItem icon={<FileText size={20} />} label="Files" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="pl-64 pb-32">
        {/* Top Bar */}
        <header className="h-20 px-12 flex items-center justify-between border-b border-white/5 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-40">
          <div className="relative w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-soniplex-accent transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search library, files or stream..." 
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-soniplex-accent/50 transition-all text-sm"
            />
          </div>
          <div className="flex items-center gap-6">
            <Bell size={20} className="text-zinc-400 cursor-pointer hover:text-white" />
            <div className="flex items-center gap-3 pl-6 border-l border-white/10">
              <div className="text-right">
                <p className="text-xs font-bold">Sonic Plex</p>
                <p className="text-[10px] text-zinc-500 font-mono">Premium User</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-soniplex-accent/20 border border-soniplex-accent/50 flex items-center justify-center text-soniplex-accent font-black">SP</div>
            </div>
          </div>
        </header>

        <div className="p-12 space-y-16 max-w-7xl mx-auto">
          {/* Hero Section */}
          <section className="relative h-[500px] rounded-[40px] overflow-hidden group">
            <Image src={MOCK_HERO.backdrop} alt="Hero" fill className="object-cover group-hover:scale-105 transition-transform duration-1000" unoptimized />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
            <div className="absolute bottom-12 left-12 max-w-2xl space-y-6">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-soniplex-accent text-black text-[10px] font-black rounded-full uppercase">Must Watch</span>
                <span className="flex items-center gap-1 text-xs font-bold text-yellow-500"><Star size={14} fill="currentColor" /> {MOCK_HERO.rating}</span>
              </div>
              <h2 className="text-6xl font-black tracking-tighter leading-none">{MOCK_HERO.title}</h2>
              <p className="text-zinc-300 text-lg line-clamp-2">{MOCK_HERO.description}</p>
              <div className="flex gap-4">
                <button className="bg-white text-black px-8 py-4 rounded-2xl font-black hover:scale-105 transition-transform flex items-center gap-3">
                  <Play fill="currentColor" /> Watch Now
                </button>
                <button className="bg-white/10 backdrop-blur-md border border-white/10 text-white px-8 py-4 rounded-2xl font-black hover:bg-white/20 transition-all">
                  More Info
                </button>
              </div>
            </div>
          </section>

          {/* Grid Sections */}
          <section className="space-y-8">
            <div className="flex items-end justify-between px-4">
              <div className="space-y-1">
                <h3 className="text-3xl font-black tracking-tight">Recent Movies</h3>
                <p className="text-zinc-500 text-sm font-medium">Continue where you left off or explore what's new.</p>
              </div>
              <button className="text-soniplex-accent flex items-center gap-2 font-bold hover:gap-3 transition-all">View All <ChevronRight size={20} /></button>
            </div>
            
            <div className="grid grid-cols-4 gap-8">
              {MOCK_MOVIES.map((movie) => (
                <motion.div key={movie.id} whileHover={{ y: -10 }} className="relative aspect-[2/3] rounded-3xl overflow-hidden shadow-2xl group border border-white/5">
                  <Image src={movie.img} alt={movie.title} fill className="object-cover transition-transform duration-500 group-hover:scale-110" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-6 left-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity space-y-2">
                    <h4 className="text-lg font-black leading-none">{movie.title}</h4>
                    <p className="text-xs text-zinc-400">{movie.year}</p>
                    <div className="flex gap-2 pt-2">
                      <div className="p-2 bg-soniplex-accent text-black rounded-xl"><Play size={16} fill="currentColor" /></div>
                      <div className="p-2 bg-white/10 rounded-xl"><Clock size={16} /></div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Books & Music Rows */}
          <div className="grid grid-cols-2 gap-12">
            {/* Books */}
            <section className="space-y-8 p-10 bg-zinc-900/30 rounded-[40px] border border-white/5">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black flex items-center gap-3"><Book className="text-soniplex-accent" /> Library</h3>
                <Sparkles className="text-zinc-600" />
              </div>
              <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                {MOCK_BOOKS.map(book => (
                  <div key={book.id} className="min-w-[160px] w-[160px] transform hover:scale-105 transition-all">
                    <BookCard {...book} />
                  </div>
                ))}
              </div>
            </section>

            {/* Music */}
            <section className="space-y-8 p-10 bg-zinc-900/30 rounded-[40px] border border-white/5">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black flex items-center gap-3"><Music className="text-soniplex-accent" /> Playlists</h3>
                <Sparkles className="text-zinc-600" />
              </div>
              <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                {MOCK_MUSIC.map(album => (
                  <div key={album.id} className="min-w-[160px] w-[160px]">
                    <MusicCard {...album} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Spotify Player (Mock) */}
      <div className="fixed bottom-0 left-0 right-0 h-24 bg-zinc-900/80 backdrop-blur-3xl border-t border-white/5 flex items-center px-8 z-[100]">
        <div className="flex items-center gap-4 w-1/3">
          <div className="w-14 h-14 rounded-xl overflow-hidden shadow-lg border border-white/10">
            <Image src={MOCK_MUSIC[0].coverArtUrl} alt="Starboy" width={56} height={56} className="object-cover" unoptimized />
          </div>
          <div>
            <h4 className="font-black text-sm">{MOCK_MUSIC[0].albumName}</h4>
            <p className="text-xs text-zinc-500 font-medium">{MOCK_MUSIC[0].artistName}</p>
          </div>
        </div>
        
        <div className="flex-1 flex flex-col items-center gap-3 max-w-xl">
          <div className="flex items-center gap-8 text-zinc-400">
            <SkipBack size={20} fill="currentColor" className="cursor-pointer hover:text-white transition-colors" />
            <div className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-xl shadow-white/10 cursor-pointer">
              <Play size={24} fill="currentColor" className="ml-1" />
            </div>
            <SkipForward size={20} fill="currentColor" className="cursor-pointer hover:text-white transition-colors" />
          </div>
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden relative">
            <div className="absolute inset-y-0 left-0 bg-soniplex-accent w-1/3 rounded-full" />
          </div>
        </div>

        <div className="w-1/3 flex justify-end gap-6 text-zinc-500">
          <Mic2 size={20} className="cursor-pointer hover:text-white" />
          <Settings size={20} className="cursor-pointer hover:text-white" />
          <div className="flex items-center gap-3 w-32">
            <Volume2 size={20} />
            <div className="flex-1 h-1 bg-white/10 rounded-full"><div className="w-3/4 h-full bg-white rounded-full" /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false, accent = false }: { icon: React.ReactNode, label: string, active?: boolean, accent?: boolean }) {
  return (
    <div className={`
      flex items-center gap-4 px-4 py-3.5 rounded-2xl cursor-pointer transition-all duration-300
      ${active ? 'bg-soniplex-accent text-black font-black' : 'text-zinc-500 hover:bg-white/5 hover:text-white font-bold'}
      ${accent && !active ? 'text-soniplex-accent bg-soniplex-accent/5' : ''}
    `}>
      {icon}
      <span className="text-sm tracking-tight">{label}</span>
    </div>
  );
}

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Film, Tv, Search, Clock, ShieldAlert, LogOut, Download, Book, Music, Maximize2, X, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import * as Avatar from '@radix-ui/react-avatar';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();

  const links = [
    { href: '/home', label: 'Home', icon: Home },
    { href: '/movies', label: 'Movies', icon: Film },
    { href: '/shows', label: 'Shows', icon: Tv },
    { href: '/stream', label: 'Live Stream', icon: Maximize2 },
    { href: '/books', label: 'Books', icon: Book },
    { href: '/music', label: 'Music', icon: Music },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/requests', label: 'My Requests', icon: Clock },
    { href: '/downloads', label: 'Downloads', icon: Download },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Transparent Overlay for closing on click outside */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm"
          />

          <motion.aside 
            initial={{ x: '100%' }} 
            animate={{ x: 0 }} 
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-screen w-80 bg-[#080808] border-l border-white/5 flex flex-col z-[1001] shadow-[-20px_0_50px_rgba(0,0,0,0.5)]"
          >
            {/* 1. Header (Menu Internal Close) */}
            <div className="p-8 flex items-center justify-between border-b border-white/5">
              <h2 className="text-xl font-black uppercase tracking-[0.3em] text-zinc-500">Navigation</h2>
              <button 
                onClick={onClose}
                className="p-3 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* 2. Main Navigation Links */}
            <nav className="flex-1 px-6 py-8 space-y-2 overflow-y-auto no-scrollbar">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={`flex items-center justify-between px-5 py-4 rounded-2xl transition-all group ${
                      isActive
                        ? 'bg-soniplex-accent text-black font-black'
                        : 'text-zinc-500 hover:text-white hover:bg-white/5 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                       <Icon size={20} className={isActive ? '' : 'group-hover:scale-110 transition-transform'} />
                       <span className="text-[11px] tracking-[0.2em] uppercase font-black">{link.label}</span>
                    </div>
                    {isActive && <ChevronRight size={14} />}
                  </Link>
                );
              })}
            </nav>

            {/* 3. PROFESSIONAL PROFILE FOOTER (Fixed at the bottom) */}
            <div className="p-8 border-t border-white/5 bg-[#050505]">
               <div className="flex items-center gap-4 mb-8">
                  <Avatar.Root className="w-12 h-12 rounded-[15px] bg-zinc-800 border border-white/10 overflow-hidden shadow-2xl">
                    <Avatar.Image className="w-full h-full object-cover" src={profile?.avatarUrl || ''} />
                    <Avatar.Fallback className="w-full h-full flex items-center justify-center bg-zinc-800 text-soniplex-accent font-black">S</Avatar.Fallback>
                  </Avatar.Root>
                  <div className="min-w-0">
                    <h4 className="text-white font-black text-xs uppercase truncate">{profile?.fullName || 'Sonic'}</h4>
                    <p className="text-zinc-600 text-[9px] uppercase tracking-widest font-black mt-0.5">{profile?.role || 'Admin'}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-3">
                  <Link 
                    href="/profile" 
                    onClick={onClose}
                    className="flex flex-col items-center justify-center p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 hover:border-soniplex-accent/30 transition-all group"
                  >
                    <ChevronRight size={14} className="text-soniplex-accent mb-2" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Settings</span>
                  </Link>

                  <button 
                    onClick={signOut}
                    className="flex flex-col items-center justify-center p-4 bg-red-500/5 border border-red-500/10 rounded-2xl hover:bg-red-500/20 transition-all group"
                  >
                    <LogOut size={14} className="text-red-500 mb-2" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-red-500">Sign Out</span>
                  </button>
               </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

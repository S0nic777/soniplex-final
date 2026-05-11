'use client';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar';

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 bg-soniplex-surface border border-soniplex-border rounded-md text-soniplex-text-primary"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setIsOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-64 h-full relative bg-soniplex-surface">
            <Sidebar />
          </div>
        </div>
      )}
    </div>
  );
}
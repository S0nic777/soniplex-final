'use client';

import React, { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-soniplex-text-primary">
      {/* 1. Header (Logo Left, Search Center, Minimal Right) */}
      <Topbar onMenuClick={() => setIsSidebarOpen(true)} />

      {/* 2. Main Content Area */}
      <main className={`transition-all duration-500 ease-in-out p-8 ${isSidebarOpen ? 'pr-[320px]' : ''}`}>
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* 3. The RIGHT DRAWER (Professional) */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </div>
  );
}

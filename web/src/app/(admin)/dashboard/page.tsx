'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLibrary } from '@/hooks/useLibrary';
import { useDownloads } from '@/hooks/useDownloads';
import { useRequests } from '@/hooks/useRequests';
import { StatsCard } from '@/components/admin/StatsCard';
import { DownloadQueue } from '@/components/admin/DownloadQueue';
import RequestCard from '@/components/requests/RequestCard';
import { LayoutDashboard, Users, Library, Download, Clock } from 'lucide-react';

export default function AdminDashboard() {
  const { recentlyAdded, movies, shows } = useLibrary();
  const { moviesQueue, showsQueue } = useDownloads();
  const { requests } = useRequests();

  const stats = [
    { label: 'Total Movies', value: movies?.length || 0, icon: Library, color: 'text-blue-500' },
    { label: 'Total Shows', value: shows?.length || 0, icon: Library, color: 'text-purple-500' },
    { label: 'Active Downloads', value: (moviesQueue?.length || 0) + (showsQueue?.length || 0), icon: Download, color: 'text-amber-500' },
    { label: 'Pending Requests', value: requests?.filter(r => r.status === 'pending').length || 0, icon: Clock, color: 'text-rose-500' },
  ];

  return (
    <div className="space-y-10 pb-12">
      <div className="flex items-center space-x-3">
        <LayoutDashboard className="text-soniplex-accent" size={32} />
        <h1 className="text-4xl font-bold text-soniplex-text-primary">Admin Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatsCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Recent Requests */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-soniplex-text-primary">Pending Requests</h2>
          <div className="space-y-4">
            {requests?.filter(r => r.status === 'pending').slice(0, 3).map(request => (
              <RequestCard key={request.id} request={request} />
            )) || (
              <p className="text-soniplex-text-secondary">No pending requests.</p>
            )}
          </div>
        </section>

        {/* Download Queue */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-soniplex-text-primary">Recent Downloads</h2>
          <DownloadQueue items={[...(moviesQueue || []), ...(showsQueue || [])].slice(0, 5)} />
        </section>
      </div>
    </div>
  );
}

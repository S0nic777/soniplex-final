'use client';

import React from 'react';
import { useRequests } from '@/hooks/useRequests';
import RequestCard from '@/components/requests/RequestCard';
import { Loader2, Clock } from 'lucide-react';

export default function RequestsPage() {
  const { requests, isLoading } = useRequests();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="animate-spin text-soniplex-accent" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center space-x-3">
        <Clock className="text-soniplex-accent" size={32} />
        <h1 className="text-4xl font-bold text-soniplex-text-primary">My Requests</h1>
      </div>

      {requests && requests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-soniplex-surface rounded-2xl border border-soniplex-border">
          <p className="text-xl text-soniplex-text-secondary">You haven't requested any media yet.</p>
          <p className="text-soniplex-text-secondary mt-2">Use the Search page to request new movies or shows!</p>
        </div>
      )}
    </div>
  );
}

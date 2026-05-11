'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    // Instant Theatre: Skip landing page and go straight to library
    router.push('/home');
  }, [router]);

  return (
    <div className="min-h-screen bg-soniplex-bg flex items-center justify-center">
      <div className="animate-pulse text-soniplex-accent font-display text-4xl font-bold tracking-tighter">
        SONIPLEX<span className="animate-ping">.</span>
      </div>
    </div>
  );
}

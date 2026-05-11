'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

console.log('useAuth hook module loaded');

export function useAuth() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // ZERO-AUTH BYPASS
  const user = {
    id: 'sonic-id-123',
    name: 'sonic',
    email: 'sonic@soniplex.local',
    role: 'admin',
    fullName: 'Sonic',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=sonic'
  };

  return {
    user,
    profile: user,
    loading: false,
    isLoading: false,
    isAuthenticated: true,
    signIn: async () => { window.location.href = '/home'; return {}; },
    signOut: async () => { window.location.href = '/'; }
  };
}


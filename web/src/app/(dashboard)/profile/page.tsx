'use client';

import { useAuth } from '@/hooks/useAuth';
import { User, Mail, Shield, Calendar, LogOut, Loader2, Camera } from 'lucide-react';
import Image from 'next/image';

export default function ProfilePage() {
  const { user, profile, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="relative h-48 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="px-8 -mt-20 relative z-10">
        <div className="flex flex-col md:flex-row items-end gap-6">
          <div className="relative group">
            <div className="w-32 h-32 rounded-3xl bg-[#111] border-4 border-[#0a0a0a] overflow-hidden shadow-2xl">
              {profile?.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-600/10">
                  <User className="w-12 h-12 text-blue-500" />
                </div>
              )}
            </div>
            <button className="absolute bottom-2 right-2 p-2 bg-blue-600 text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 pb-2">
            <h1 className="text-3xl font-black text-white tracking-tight">{profile?.fullName || 'User'}</h1>
            <p className="text-gray-400 font-medium">{user?.email}</p>
          </div>

          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl font-bold transition-all duration-300 border border-red-500/20"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
        <div className="p-6 bg-[#111] rounded-3xl border border-white/5 space-y-4 shadow-xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-blue-500" />
            Account Information
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-400">Email</span>
              </div>
              <span className="text-sm text-white font-medium">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-400">Role</span>
              </div>
              <span className="text-sm px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded text-xs font-bold uppercase tracking-wider border border-blue-500/20">
                {profile?.role || 'User'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-400">Member Since</span>
              </div>
              <span className="text-sm text-white font-medium">
                {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 bg-[#111] rounded-3xl border border-white/5 space-y-4 shadow-xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-500" />
            Security
          </h3>
          <p className="text-sm text-gray-500">Manage your password and security settings to keep your account safe.</p>
          <div className="pt-2">
            <button className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/5">
              Change Password
            </button>
          </div>
          <div className="pt-2">
            <button className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/5">
              Two-Factor Authentication
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

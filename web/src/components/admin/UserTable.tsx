'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { 
  Shield, 
  User, 
  MoreVertical, 
  Mail, 
  Calendar, 
  Ban, 
  CheckCircle,
  Search,
  ChevronDown
} from 'lucide-react';
import { UserProfile } from '@/types/user';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { format } from 'date-fns';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function UserTable() {
  const { data: users, error, mutate } = useSWR<UserProfile[]>('/api/admin/users', fetcher);
  const [searchTerm, setSearchTerm] = useState('');

  const handleUpdateRole = async (userId: string, newRole: 'admin' | 'user') => {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole }),
      });
      if (response.ok) mutate();
    } catch (err) {
      console.error('Failed to update role:', err);
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    // Assuming status is managed by a separate field or just an update
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isDisabled: !currentStatus }),
      });
      if (response.ok) mutate();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const filteredUsers = users?.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (error) return <div className="text-red-500 p-4 bg-red-500/10 rounded-lg">Error loading users</div>;
  if (!users) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/50">
              <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Joined</th>
              <th className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filteredUsers?.map((user) => (
              <tr key={user.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.username} className="h-full w-full rounded-full object-cover" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{user.fullName || user.username}</div>
                      <div className="text-xs text-zinc-500 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.username}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.role === 'admin' 
                    ? 'bg-amber-500/10 text-amber-500' 
                    : 'bg-zinc-500/10 text-zinc-400'
                  }`}>
                    <Shield className="h-3 w-3" />
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(user.createdAt), 'MMM d, yyyy')}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger className="p-2 hover:bg-zinc-700 rounded-lg text-zinc-400">
                      <MoreVertical className="h-4 w-4" />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content className="min-w-[180px] bg-zinc-900 border border-zinc-800 rounded-lg p-1 shadow-xl z-50">
                        <DropdownMenu.Item 
                          className="flex items-center gap-2 px-3 py-2 text-sm text-white hover:bg-zinc-800 rounded cursor-pointer outline-none"
                          onClick={() => handleUpdateRole(user.id, user.role === 'admin' ? 'user' : 'admin')}
                        >
                          <Shield className="h-4 w-4 text-indigo-500" />
                          Make {user.role === 'admin' ? 'User' : 'Admin'}
                        </DropdownMenu.Item>
                        <DropdownMenu.Item 
                          className="flex items-center gap-2 px-3 py-2 text-sm text-white hover:bg-zinc-800 rounded cursor-pointer outline-none"
                        >
                          <Ban className="h-4 w-4 text-rose-500" />
                          Disable Account
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

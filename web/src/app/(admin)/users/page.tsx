'use client';

import React from 'react';
import { UserTable } from '@/components/admin/UserTable';
import { Users } from 'lucide-react';

export default function UsersPage() {
  return (
    <div className="space-y-10 pb-12">
      <div className="flex items-center space-x-3">
        <Users className="text-soniplex-accent" size={32} />
        <h1 className="text-4xl font-bold text-soniplex-text-primary">User Management</h1>
      </div>

      <div className="bg-soniplex-surface border border-soniplex-border rounded-2xl overflow-hidden shadow-xl">
        <UserTable />
      </div>
    </div>
  );
}

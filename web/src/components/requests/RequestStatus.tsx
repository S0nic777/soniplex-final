'use client';

import React from 'react';
import { RequestStatus as StatusType } from '@/types/request';
import { CheckCircle2, Clock, XCircle, Download, AlertCircle } from 'lucide-react';

interface RequestStatusProps {
  status: StatusType;
  className?: string;
}

const RequestStatus: React.FC<RequestStatusProps> = ({ status, className = '' }) => {
  const getStatusConfig = (status: StatusType) => {
    switch (status) {
      case 'available':
        return {
          label: 'Available',
          icon: CheckCircle2,
          colors: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        };
      case 'pending':
        return {
          label: 'Pending Approval',
          icon: Clock,
          colors: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        };
      case 'approved':
        return {
          label: 'Approved',
          icon: Download,
          colors: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        };
      case 'declined':
        return {
          label: 'Declined',
          icon: XCircle,
          colors: 'bg-red-500/10 text-red-500 border-red-500/20',
        };
      case 'failed':
        return {
          label: 'Failed',
          icon: AlertCircle,
          colors: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
        };
      default:
        return {
          label: status,
          icon: AlertCircle,
          colors: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${config.colors} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      <span>{config.label}</span>
    </div>
  );
};

export default RequestStatus;

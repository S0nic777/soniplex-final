import React from 'react';
import { LucideIcon } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  className,
}: StatsCardProps) {
  return (
    <div className={cn("bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-zinc-400 font-medium text-sm">{title}</h3>
        <Icon className="w-5 h-5 text-indigo-500" />
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-white leading-none">{value}</span>
        {trend && (
          <span className={cn(
            "text-xs font-medium mb-1",
            trend.isUp ? "text-emerald-500" : "text-rose-500"
          )}>
            {trend.isUp ? '+' : '-'}{trend.value}%
          </span>
        )}
      </div>
      {description && (
        <p className="mt-2 text-xs text-zinc-500">{description}</p>
      )}
    </div>
  );
}

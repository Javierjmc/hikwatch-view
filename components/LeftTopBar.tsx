"use client";

import { Circle, Building2, Activity } from 'lucide-react';

export const LeftTopBar = () => {
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  return (
    <div className="flex gap-4 items-center">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Circle className="w-3 h-3 fill-emerald-500 text-emerald-500 animate-pulse" />
          <Building2 className="w-6 h-6 text-emerald-500 dark:text-emerald-200" />
          <span className="font-bold text-slate-700 dark:text-white text-lg" style={{ fontFamily: 'var(--font-space-mono)' }}>
            HIKWATCH
          </span>
        </div>
        <div className="h-6 w-px bg-gray-600"></div>
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-500 dark:text-blue-200" />
          <span className="text-slate-400 text-sm font-medium">Dashboard</span>
        </div>
      </div>
      <div className="text-slate-400 dark:text-slate-500 text-sm" style={{ fontFamily: 'var(--font-space-mono)' }}>
        {currentDate}
      </div>
    </div>
  )
}

"use client";

import React from 'react';
import { 
  BarChart3, 
  CreditCard, 
  Clock, 
  Timer, 
  XCircle,
  Activity
} from 'lucide-react';

export type TabType = 'resumen' | 'tarjeta' | 'horas' | 'tarde' | 'ausencias';

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

interface TabConfig {
  id: TabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const TABS: TabConfig[] = [
  { 
    id: 'resumen', 
    label: 'Resumen', 
    icon: BarChart3,
    color: 'blue'
  },
  { 
    id: 'tarjeta', 
    label: 'Tarjeta de Tiempo', 
    icon: CreditCard,
    color: 'emerald'
  },
  { 
    id: 'horas', 
    label: 'Horas Trabajadas', 
    icon: Clock,
    color: 'amber'
  },
  { 
    id: 'tarde', 
    label: 'Llegadas Tardías', 
    icon: Timer,
    color: 'orange'
  },
  { 
    id: 'ausencias', 
    label: 'Ausencias', 
    icon: XCircle,
    color: 'red'
  },
];

export const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const handleTabClick = (tabId: TabType) => {
    console.log('Clic en tab:', tabId);
    onTabChange(tabId);
  };

  const getTabStyles = (isActive: boolean, color: string) => {
    if (isActive) {
      const colorClasses = {
        blue: 'text-blue-500 dark:text-blue-200 border-[var(--kpi-blue-icon)] bg-blue-100 dark:bg-blue-500/15 shadow-lg',
        emerald: 'text-emerald-500 dark:text-emerald-200 border-[var(--kpi-emerald-icon)] bg-emerald-100 dark:bg-emerald-500/15 shadow-lg',
        amber: 'text-amber-500 dark:text-amber-200 border-[var(--kpi-amber-icon)] bg-amber-100 dark:bg-amber-500/15 shadow-lg',
        orange: 'text-amber-500 dark:text-amber-200 border-[var(--kpi-amber-icon)] bg-amber-100 dark:bg-amber-500/15 shadow-lg',
        red: 'text-red-500 dark:text-rose-200 border-[var(--kpi-rose-icon)] bg-red-100 dark:bg-rose-500/15 shadow-lg',
      };
      return colorClasses[color as keyof typeof colorClasses];
    }
    return 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:text-white hover:bg-slate-100 dark:bg-slate-800/30';
  };

  return (
    <div className="border-b border-gray-200 dark:border-slate-700/50 mb-8">
      <div className="flex overflow-hidden gap-1">
        {TABS.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-300 whitespace-nowrap
                border-b-2 -mb-px rounded-t-lg
                ${getTabStyles(isActive, tab.color)}
              `}
            >
              <IconComponent className="w-4 h-4" />
              <span className="">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

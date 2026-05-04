"use client";

import React from 'react';
import { Users, UserCheck, UserX, Clock, Percent, TrendingUp, TrendingDown } from 'lucide-react';
import { KpiCardProps as IKpiCardProps, KpiColorType } from '../types/index';

interface KpiCardProps extends IKpiCardProps {
  id?: string | number;
  title: string;
  value: string | number;
  variation: number;
  colorType?: KpiColorType;
  subtitle?: string;
  loading?: boolean;
  realData?: {
    currentValue: number;
    previousValue: number;
    trend: 'up' | 'down' | 'stable';
    percentageChange: number;
  };
}

export const KpiCard = ({ 
  title, 
  value, 
  variation,
  colorType,
  subtitle,
  loading,
  realData
}: KpiCardProps) => {
  
  // Usar datos reales si están disponibles
  const currentValue = realData?.currentValue || (typeof value === 'number' ? value : parseFloat(value.toString()) || 0);
  const previousValue = realData?.previousValue || 0;
  const trend = realData?.trend || (variation > 0 ? 'up' : variation < 0 ? 'down' : 'stable');
  const percentageChange = realData?.percentageChange || variation;
  
  const isPositive = trend === 'up';
  const isNeutral = trend === 'stable';
  
  const getIconForTitle = (title: string) => {
    if (title.toLowerCase().includes('total') || title.toLowerCase().includes('employees')) return Users;
    if (title.toLowerCase().includes('normal')) return UserCheck;
    if (title.toLowerCase().includes('absent')) return UserX;
    if (title.toLowerCase().includes('late')) return Clock;
    if (title.toLowerCase().includes('presence') || title.toLowerCase().includes('%')) return Percent;
    return Users;
  };

  const IconComponent = getIconForTitle(title);

  // Sistema de temas con variables CSS
  const getCardTheme = () => {
    const titleLower = title.toLowerCase();
    
    if (titleLower.includes('total') || titleLower.includes('employees')) {
      return {
        bg: 'bg-emerald-100 dark:bg-emerald-500/15',
        border: 'border-emerald-200 dark:border-emerald-500/40',
        iconBg: 'bg-emerald-100 dark:bg-emerald-500/15',
        iconBorder: 'border-emerald-200 dark:border-emerald-500/40',
        iconColor: 'text-emerald-500 dark:text-emerald-200',
        valueBg: 'from-emerald-50 dark:from-emerald-500/15 to-emerald-50 dark:to-emerald-500/15',
        trendColor: 'text-emerald-700 dark:text-emerald-300',
        trendBg: 'bg-emerald-100 dark:bg-emerald-500/15',
        hoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-500/40',
        hoverGlow: 'hover:shadow-emerald-500/10 dark:hover:shadow-emerald-500/25',
        titleColor: 'text-slate-500 dark:text-slate-400'
      };
    } else if (titleLower.includes('normal')) {
      return {
        bg: 'bg-blue-100 dark:bg-blue-500/15',
        border: 'border-blue-200 dark:border-blue-500/40',
        iconBg: 'bg-blue-100 dark:bg-blue-500/15',
        iconBorder: 'border-blue-200 dark:border-blue-500/40',
        iconColor: 'text-blue-500 dark:text-blue-200',
        valueBg: 'from-blue-50 dark:from-blue-500/15 to-blue-50 dark:to-blue-500/15',
        trendColor: 'text-blue-700 dark:text-blue-300',
        trendBg: 'bg-blue-100 dark:bg-blue-500/15',
        hoverBorder: 'hover:border-blue-300 dark:hover:border-blue-500/40',
        hoverGlow: 'hover:shadow-blue-500/10 dark:hover:shadow-blue-500/25',
        titleColor: 'text-slate-500 dark:text-slate-400'
      };
    } else if (titleLower.includes('absent')) {
      return {
        bg: 'bg-red-100 dark:bg-rose-500/15',
        border: 'border-red-200 dark:border-rose-500/40',
        iconBg: 'bg-red-100 dark:bg-rose-500/15',
        iconBorder: 'border-red-200 dark:border-rose-500/40',
        iconColor: 'text-red-500 dark:text-rose-200',
        valueBg: 'from-red-50 dark:from-rose-500/15 to-red-50 dark:to-rose-500/15',
        trendColor: 'text-red-700 dark:text-rose-300',
        trendBg: 'bg-red-100 dark:bg-rose-500/15',
        hoverBorder: 'hover:border-red-300 dark:hover:border-rose-500/40',
        hoverGlow: 'hover:shadow-red-500/10 dark:hover:shadow-rose-500/25',
        titleColor: 'text-slate-500 dark:text-slate-400'
      };
    } else if (titleLower.includes('late')) {
      return {
        bg: 'bg-amber-100 dark:bg-amber-500/15',
        border: 'border-amber-200 dark:border-amber-500/40',
        iconBg: 'bg-amber-100 dark:bg-amber-500/15',
        iconBorder: 'border-amber-200 dark:border-amber-500/40',
        iconColor: 'text-amber-500 dark:text-amber-200',
        valueBg: 'from-amber-50 dark:from-amber-500/15 to-amber-50 dark:to-amber-500/15',
        trendColor: 'text-amber-700 dark:text-amber-300',
        trendBg: 'bg-amber-100 dark:bg-amber-500/15',
        hoverBorder: 'hover:border-amber-300 dark:hover:border-amber-500/40',
        hoverGlow: 'hover:shadow-amber-500/10 dark:hover:shadow-amber-500/25',
        titleColor: 'text-slate-500 dark:text-slate-400'
      };
    } else if (titleLower.includes('presence') || titleLower.includes('%')) {
      return {
        bg: 'bg-purple-100 dark:bg-purple-500/15',
        border: 'border-purple-200 dark:border-purple-500/40',
        iconBg: 'bg-purple-100 dark:bg-purple-500/15',
        iconBorder: 'border-purple-200 dark:border-purple-500/40',
        iconColor: 'text-purple-500 dark:text-purple-200',
        valueBg: 'from-purple-50 dark:from-purple-500/15 to-purple-50 dark:to-purple-500/15',
        trendColor: 'text-purple-700 dark:text-purple-300',
        trendBg: 'bg-purple-100 dark:bg-purple-500/15',
        hoverBorder: 'hover:border-purple-300 dark:hover:border-purple-500/40',
        hoverGlow: 'hover:shadow-purple-500/10 dark:hover:shadow-purple-500/25',
        titleColor: 'text-slate-500 dark:text-slate-400'
      };
    } else {
      return {
        bg: 'bg-slate-100 dark:bg-slate-800/30',
        border: 'border-gray-200 dark:border-slate-700/50',
        iconBg: 'bg-slate-100 dark:bg-slate-800/30',
        iconBorder: 'border-gray-200 dark:border-slate-700/50',
        iconColor: 'text-slate-500 dark:text-slate-400',
        valueBg: 'from-slate-100 dark:from-slate-800/30 to-slate-100 dark:to-slate-800/30',
        trendColor: 'text-slate-500 dark:text-slate-400',
        trendBg: 'bg-slate-100 dark:bg-slate-800/30',
        hoverBorder: 'hover:border-gray-200 dark:border-slate-700/50',
        hoverGlow: 'hover:shadow-black/5 dark:hover:shadow-black/50',
        titleColor: 'text-slate-500 dark:text-slate-400'
      };
    }
  };

  const theme = getCardTheme();

  // Formateo inteligente de valores
  const formatValue = (val: number) => {
    if (val >= 1000000) {
      return (val / 1000000).toFixed(1) + 'M';
    } else if (val >= 1000) {
      return (val / 1000).toFixed(1) + 'K';
    }
    return val.toString();
  };

  if (loading) {
    return (
      <div className={`
        group relative ${theme.bg} ${theme.border} rounded-2xl 
        backdrop-blur-sm transition-all duration-300 
        ${theme.hoverBorder} ${theme.hoverGlow}
      `}>
        <div className="p-5">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800/30 rounded-xl"></div>
              <div className="w-12 h-6 bg-slate-100 dark:bg-slate-800/30 rounded-lg"></div>
            </div>
            <div className="h-4 bg-slate-100 dark:bg-slate-800/30 rounded-lg w-24 mb-2"></div>
            <div className="h-8 bg-slate-100 dark:bg-slate-800/30 rounded-lg w-28"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`
      group relative ${theme.bg} ${theme.border} rounded-2xl 
      backdrop-blur-sm transition-all duration-300 
      hover:scale-[1.01] hover:shadow-lg
      ${theme.hoverBorder} ${theme.hoverGlow}
      flex flex-col
    `}>
      <div className="p-5 flex flex-col flex-1">
        {/* Header compacto */}
        <div className="flex items-center justify-between mb-3">
          {/* Icono minimalista */}
          <div className={`
            w-10 h-10 rounded-xl ${theme.iconBg} ${theme.iconBorder} 
            flex items-center justify-center transition-all duration-300 
            group-hover:scale-105
          `}>
            <IconComponent className={`w-5 h-5 ${theme.iconColor}`} />
          </div>
          
          {/* Badge de tendencia compacto */}
          {!isNeutral && (
            <div className={`
              inline-flex items-center gap-1.5 px-2.5 py-1 
              ${theme.trendBg} rounded-lg border border-current/20
              transition-all duration-300 hover:scale-105
            `}>
              <div className={`w-1.5 h-1.5 ${theme.trendColor} rounded-full`}></div>
              <span className={`text-xs font-bold ${theme.trendColor}`}>
                {isPositive ? '+' : ''}{percentageChange}%
              </span>
            </div>
          )}
        </div>

        {/* Contenido principal compacto */}
        <div className="space-y-2">
          {/* Título */}
          <div className={`font-mono text-xs font-semibold uppercase tracking-wider ${theme.titleColor}`}>
            {title}
          </div>
          
          {/* Valor con fondo sutil */}
          <div className={`
            relative inline-block px-3 py-1.5 rounded-lg 
            bg-gradient-to-r ${theme.valueBg}
          `}>
            <span className="text-2xl font-black text-slate-700 dark:text-white">
              {formatValue(currentValue)}
            </span>
          </div>
          
          {/* Subtítulo si existe */}
          {subtitle && (
            <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              {subtitle}
            </div>
          )}
          
          {/* Indicador de tendencia */}
          {!isNeutral && (
            <div className={`
              flex items-center gap-1.5 text-xs font-medium
              ${theme.trendColor}
            `}>
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span className="font-mono">
                {Math.abs(percentageChange)}% vs anterior
              </span>
            </div>
          )}
        </div>
        
        {/* Comparación compacta solo si hay datos reales */}
        {realData && (
          <div className="mt-auto pt-3 border-t border-gray-200 dark:border-slate-700/50">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1">
                <span className="text-slate-400 dark:text-slate-500">Act:</span>
                <span className="font-bold text-slate-700 dark:text-white">{formatValue(currentValue)}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-slate-400 dark:text-slate-500">Ant:</span>
                <span className="font-bold text-slate-700 dark:text-white">{formatValue(previousValue)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
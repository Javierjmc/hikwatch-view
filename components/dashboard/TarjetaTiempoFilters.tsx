"use client";

import React, { useState, useCallback } from 'react';
import { FiltrosTab } from '@/types/employee';
import { useDashboard } from '@/contexts/DashboardContext';
import { useManualFilters } from '@/hooks/useManualFilters';
import { Filter, RotateCcw, Check, AlertCircle } from 'lucide-react';
import { GERENCIAS, DEPARTAMENTOS_POR_GERENCIA, ESTADOS_ASISTENCIA, DIRECCIONES, GERENCIAS_POR_DIRECCION } from '@/constants/organizacion';

interface TarjetaTiempoFiltersProps {
  filters: FiltrosTab;
  onFiltersChange: (filters: FiltrosTab) => void;
  gerencias: string[];
  departamentos: string[];
}

export const TarjetaTiempoFilters: React.FC<TarjetaTiempoFiltersProps> = ({
  filters,
  onFiltersChange,
  gerencias,
  departamentos
}) => {
  const { loadingState } = useDashboard();
  const [estadosSeleccionados, setEstadosSeleccionados] = useState<string[]>([]);

  const handleApply = useCallback((newFilters: FiltrosTab) => {
    onFiltersChange(newFilters);
  }, [onFiltersChange]);

  const {
    pendingFilters,
    appliedFilters,
    hasPendingChanges,
    setPendingFilters,
    updatePendingFilter,
    applyFilters,
    resetToApplied,
    clearAll
  } = useManualFilters<FiltrosTab>({
    initialFilters: filters,
    onApply: handleApply
  });

  // Usar constantes centralizadas
  const gerenciasOptions = GERENCIAS;
  const departamentosPorGerencia = Object.fromEntries(
    Object.entries(DEPARTAMENTOS_POR_GERENCIA).map(([key, depts]) => [
      key,
      depts.map(d => d.value)
    ])
  );
  const estadosOptions = ESTADOS_ASISTENCIA;


  const handleDireccionChange = (direccion: string) => {
    setPendingFilters(prev => ({
      ...prev,
      direccion: direccion || undefined,
      gerencia: undefined,
      departamento: undefined
    }));
  };

  const handleGerenciaChange = (gerencia: string) => {
    setPendingFilters(prev => ({
      ...prev,
      gerencia: gerencia || undefined,
      departamento: undefined
    }));
  };

  const handleDepartamentoChange = (departamento: string) => {
    updatePendingFilter('departamento', departamento || undefined);
  };

  const handleEstadoToggle = (estado: string) => {
    const nuevosEstados = estadosSeleccionados.includes(estado)
      ? estadosSeleccionados.filter(e => e !== estado)
      : [...estadosSeleccionados, estado];
    
    setEstadosSeleccionados(nuevosEstados);
    
    const estadosFilter = nuevosEstados.length > 0 ? nuevosEstados.join(',') : undefined;
    
    setPendingFilters(prev => ({
      ...prev,
      estados: estadosFilter
    }));
  };

  const handleDateChange = (campo: 'fechaInicio' | 'fechaFin', valor: string) => {
    updatePendingFilter(campo, valor || undefined);
  };

  const handleTipoFechaChange = (tipo: string) => {
    setPendingFilters(prev => {
      const next = { ...prev, tipoFecha: tipo };
      const hoy = new Date();
      // Safe string format
      const format = (d: Date) => d.toISOString().split('T')[0];
      
      let inicio = new Date(hoy);
      let fin = new Date(hoy);
      
      if (tipo === '7_dias') {
        inicio.setDate(hoy.getDate() - 7);
      } else if (tipo === '30_dias') {
        inicio.setDate(hoy.getDate() - 30);
      } else if (tipo === 'esta_semana') {
        const day = hoy.getDay();
        const diffToMonday = hoy.getDate() - day + (day === 0 ? -6 : 1);
        inicio.setDate(diffToMonday);
      } else if (tipo === 'semana_pasada') {
        const day = hoy.getDay();
        const diffToMondayThisWeek = hoy.getDate() - day + (day === 0 ? -6 : 1);
        inicio.setDate(diffToMondayThisWeek - 7);
        fin = new Date(inicio);
        fin.setDate(inicio.getDate() + 6);
      } else if (tipo === 'este_mes') {
        inicio.setDate(1);
      } else if (tipo === 'mes_pasado') {
        inicio.setMonth(hoy.getMonth() - 1);
        inicio.setDate(1);
        fin = new Date(inicio);
        fin.setMonth(inicio.getMonth() + 1);
        fin.setDate(0);
      } else if (tipo === 'personalizado' || !tipo) {
        next.fechaInicio = undefined;
        next.fechaFin = undefined;
        return next;
      }
      
      next.fechaInicio = format(inicio);
      next.fechaFin = format(fin);
      return next;
    });
  };

  const handleBusquedaChange = (valor: string) => {
    updatePendingFilter('busqueda', valor || undefined);
  };

  const handleRangoHorasChange = (valor: string) => {
    updatePendingFilter('rangoHoras', valor || undefined);
  };

  // Actualizar estados seleccionados cuando cambian los filtros aplicados
  React.useEffect(() => {
    if (appliedFilters.estados) {
      setEstadosSeleccionados(appliedFilters.estados.split(','));
    } else {
      setEstadosSeleccionados([]);
    }
  }, [appliedFilters.estados]);

  const departamentosDisponibles = pendingFilters.gerencia 
    ? departamentosPorGerencia[pendingFilters.gerencia] || []
    : [];

  const appliedDepartamentosDisponibles = appliedFilters.gerencia
    ? departamentosPorGerencia[appliedFilters.gerencia] || []
    : [];

  const hasActiveFilters = appliedFilters.direccion ||
    appliedFilters.gerencia || 
    appliedFilters.departamento || 
    appliedFilters.estados || 
    appliedFilters.busqueda ||
    appliedFilters.tipoFecha ||
    appliedFilters.fechaInicio ||
    appliedFilters.fechaFin ||
    appliedFilters.rangoHoras;

  // Filtrar gerencias disponibles según dirección seleccionada
  const gerenciasFiltradas = pendingFilters.direccion
    ? GERENCIAS.filter(g => (GERENCIAS_POR_DIRECCION[pendingFilters.direccion!] || []).includes(g.value))
    : GERENCIAS;

  return (
    <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center border border-blue-500/30">
              <Filter className="w-5 h-5 text-blue-500 dark:text-blue-200" />
            </div>
            <div>
              <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                Filtros de búsqueda
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                Selecciona filtros y presiona Aplicar
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {hasPendingChanges && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 rounded-full">
                <AlertCircle className="w-4 h-4 text-amber-500 dark:text-amber-200" />
                <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">Cambios pendientes</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              {loadingState.isFiltering ? (
                <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
              ) : hasActiveFilters ? (
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-500" />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="relative p-6">
        {/* Línea principal de filtros */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Búsqueda */}
          <div className="flex-1 min-w-[250px] max-w-lg">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-4 h-4 text-slate-500 dark:text-slate-400 group-focus-within:text-blue-500 dark:text-blue-200 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-7 7-7 7 0 11 7 7 7-11-7-7z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Buscar empleado por nombre o ID..."
                value={pendingFilters.busqueda || ''}
                onChange={(e) => handleBusquedaChange(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-600 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50"
              />
              {pendingFilters.busqueda && (
                <button
                  onClick={() => handleBusquedaChange('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="w-4 h-4 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-white transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Dirección */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
            <select
              value={pendingFilters.direccion || ''}
              onChange={(e) => handleDireccionChange(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[180px]"
            >
              <option value="">Todas las direcciones</option>
              {DIRECCIONES.map(dir => (
                <option key={dir.value} value={dir.value}>
                  {dir.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Gerencia */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <select
              value={pendingFilters.gerencia || ''}
              onChange={(e) => handleGerenciaChange(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[180px]"
            >
              <option value="">Todas las gerencias</option>
              {gerenciasFiltradas.map(gerencia => (
                <option key={gerencia.value} value={gerencia.value}>
                  {gerencia.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Departamento */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <select
              value={pendingFilters.departamento || ''}
              onChange={(e) => handleDepartamentoChange(e.target.value)}
              disabled={!pendingFilters.gerencia}
              className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[180px] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-100 dark:bg-slate-800/30"
            >
              <option value="">Todos los departamentos</option>
              {departamentosDisponibles.map(departamento => (
                <option key={departamento} value={departamento}>
                  {departamento}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Tipo de Fecha */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <select
              value={pendingFilters.tipoFecha || ''}
              onChange={(e) => handleTipoFechaChange(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="">Rango de fechas</option>
              <option value="7_dias">Últimos 7 días</option>
              <option value="30_dias">Últimos 30 días</option>
              <option value="esta_semana">Esta semana</option>
              <option value="semana_pasada">Semana pasada</option>
              <option value="este_mes">Este mes</option>
              <option value="mes_pasado">Mes pasado</option>
              <option value="personalizado">Personalizado</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Fechas Personalizadas (Solo si tipoFecha === 'personalizado') */}
          {pendingFilters.tipoFecha === 'personalizado' && (
            <>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500">De:</span>
                </div>
                <input
                  type="date"
                  value={pendingFilters.fechaInicio || ''}
                  onChange={(e) => handleDateChange('fechaInicio', e.target.value)}
                  className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-9 pr-4 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[130px]"
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500">A:</span>
                </div>
                <input
                  type="date"
                  value={pendingFilters.fechaFin || ''}
                  onChange={(e) => handleDateChange('fechaFin', e.target.value)}
                  className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-9 pr-4 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[130px]"
                />
              </div>
            </>
          )}

          {/* Rango de Horas */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <select
              value={pendingFilters.rangoHoras || ''}
              onChange={(e) => handleRangoHorasChange(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="">Horas Trabajadas</option>
              <option value="sin_asistencia">Sin asistencia (0h)</option>
              <option value="parcial">Parcial (1-6h)</option>
              <option value="incompleto">Incompleto (6-8h)</option>
              <option value="completo">Completo (8h+)</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Estados */}
          <div className="flex gap-3">
            {estadosOptions.map(estado => {
              const isSelected = estadosSeleccionados.includes(estado.value);
              const estadoConfig = {
                'Normal': { 
                  bg: 'from-emerald-500/10 via-emerald-500/5 to-transparent', 
                  border: 'border-emerald-500/30', 
                  text: 'text-emerald-700 dark:text-emerald-300', 
                  icon: '✓',
                  iconBg: 'bg-emerald-400',
                  hover: 'hover:from-emerald-500/20 hover:via-emerald-500/10 hover:to-transparent'
                },
                'Tarde': { 
                  bg: 'from-amber-500/10 via-amber-500/5 to-transparent', 
                  border: 'border-amber-500/30', 
                  text: 'text-amber-700 dark:text-amber-300', 
                  icon: '⏱',
                  iconBg: 'bg-amber-400',
                  hover: 'hover:from-amber-500/20 hover:via-amber-500/10 hover:to-transparent'
                },
                'Ausente': { 
                  bg: 'from-red-500/10 via-red-500/5 to-transparent', 
                  border: 'border-red-500/30', 
                  text: 'text-red-700 dark:text-rose-300', 
                  icon: '✕',
                  iconBg: 'bg-red-400',
                  hover: 'hover:from-red-500/20 hover:via-red-500/10 hover:to-transparent'
                }
              };
              const config = estadoConfig[estado.value as keyof typeof estadoConfig];
              
              return (
                <label key={estado.value} className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleEstadoToggle(estado.value)}
                      className="sr-only"
                    />
                    <div className={`relative w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                      isSelected 
                        ? `bg-gradient-to-br ${config.bg} ${config.border} border-current shadow-lg`
                        : 'bg-slate-100 dark:bg-slate-800/30 border-gray-200 dark:border-slate-700/50 group-hover:border-slate-500/50'
                    }`}>
                      {isSelected && (
                        <>
                          <div className={`w-4 h-4 ${config.iconBg} rounded-lg flex items-center justify-center shadow-sm`}>
                            <span className="text-slate-700 dark:text-white text-xs font-bold">{config.icon}</span>
                          </div>
                          <div className={`absolute inset-0 ${config.iconBg} rounded-xl animate-ping opacity-20`}></div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-all duration-300 ${
                      isSelected 
                        ? config.text
                        : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:text-white'
                    }`}>
                      {estado.value === 'Normal' ? 'A Tiempo' : estado.value === 'Tarde' ? 'Tardanza' : 'Ausente'}
                    </span>
                    <span className={`text-xs transition-all duration-300 ${
                      isSelected 
                        ? `${config.text} opacity-70`
                        : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:text-slate-400'
                    }`}>
                      {estado.value === 'Normal' ? 'Presente' : estado.value === 'Tarde' ? 'Retrasado' : 'Falta'}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Botones de acción */}
          {hasPendingChanges && (
            <>
              <button
                onClick={resetToApplied}
                className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl px-4 py-3 text-xs text-slate-500 dark:text-slate-400 hover:border-slate-500/50 hover:text-slate-700 dark:text-white transition-all duration-300 font-mono font-bold tracking-wider uppercase flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Descartar</span>
              </button>
              <button
                onClick={applyFilters}
                disabled={loadingState.isFiltering}
                className="bg-gradient-to-r from-emerald-600/80 to-emerald-500/80 border border-emerald-500/50 rounded-xl px-4 py-3 text-xs text-slate-700 dark:text-white hover:from-emerald-500 hover:to-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-mono font-bold tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                {loadingState.isFiltering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Aplicando...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Aplicar Filtros</span>
                  </>
                )}
              </button>
            </>
          )}
          
          {/* Limpiar - solo mostrar si hay filtros activos aplicados */}
          {hasActiveFilters && !hasPendingChanges && (
            <button
              onClick={clearAll}
              className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 border border-gray-200 dark:border-slate-700/50 rounded-xl px-4 py-3 text-xs text-slate-500 dark:text-slate-400 hover:border-blue-500/50 hover:text-blue-700 dark:text-blue-300 hover:from-blue-500/10 hover:to-indigo-500/10 transition-all duration-300 font-mono font-bold tracking-wider uppercase group flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4 group-hover:-rotate-180 transition-transform duration-300" />
              <span>Limpiar Todo</span>
            </button>
          )}
        </div>

        {/* Indicadores de filtros activos APLICADOS */}
        {hasActiveFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase text-slate-400 dark:text-slate-500 tracking-wider">Filtros aplicados:</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {Object.values(appliedFilters).filter(v => v !== undefined && v !== '').length} activos
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {appliedFilters.gerencia && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Gerencia: {gerenciasOptions.find(g => g.value === appliedFilters.gerencia)?.label}
                  </span>
                </div>
              )}
              {appliedFilters.departamento && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Departamento: {appliedFilters.departamento}
                  </span>
                </div>
              )}
              {appliedFilters.estados && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Estados: {appliedFilters.estados}
                  </span>
                </div>
              )}
              {appliedFilters.busqueda && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Búsqueda: "{appliedFilters.busqueda}"
                  </span>
                </div>
              )}
              {appliedFilters.rangoHoras && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Rango Horas: {
                      appliedFilters.rangoHoras === 'sin_asistencia' ? 'Sin asistencia' :
                      appliedFilters.rangoHoras === 'parcial' ? 'Parcial 1-6h' :
                      appliedFilters.rangoHoras === 'incompleto' ? 'Incompleto 6-8h' :
                      appliedFilters.rangoHoras === 'completo' ? 'Completo 8h+' : ''
                    }
                  </span>
                </div>
              )}
              {(appliedFilters.tipoFecha || appliedFilters.fechaInicio) && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Fecha: {
                      appliedFilters.tipoFecha === '7_dias' ? 'Últimos 7 días' :
                      appliedFilters.tipoFecha === '30_dias' ? 'Últimos 30 días' :
                      appliedFilters.tipoFecha === 'esta_semana' ? 'Esta semana' :
                      appliedFilters.tipoFecha === 'semana_pasada' ? 'Semana pasada' :
                      appliedFilters.tipoFecha === 'este_mes' ? 'Este mes' :
                      appliedFilters.tipoFecha === 'mes_pasado' ? 'Mes pasado' :
                      (appliedFilters.fechaInicio && appliedFilters.fechaFin) ? `Del ${appliedFilters.fechaInicio} al ${appliedFilters.fechaFin}` : 
                      'Rango personalizado'
                    }
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mensaje de error */}
        {loadingState.error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-red-500 dark:text-rose-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-red-500 dark:text-rose-200">{loadingState.error}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

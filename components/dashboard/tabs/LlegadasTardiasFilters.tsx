'use client'

import React, { useState, useCallback } from 'react'
import { useManualFilters } from '@/hooks/useManualFilters'
import { Filter, RotateCcw, Check, AlertCircle } from 'lucide-react'
import { ESTRUCTURA_ORGANIZACIONAL, TURNOS, DIRECCIONES, GERENCIAS_POR_DIRECCION, getDireccionLabel } from '@/constants/organizacion'

interface LlegadasTardiasFiltersProps {
  onFilterChange: (filters: any) => void
}

// Usar estructura centralizada
const estructuraOrganizacional = ESTRUCTURA_ORGANIZACIONAL;

// Usar constantes centralizadas
const turnosDisponibles = TURNOS;

// Datos de ejemplo para selectores - estructura jerárquica
const mockGerencias = estructuraOrganizacional.gerencias;
const mockDepartamentos = [{ value: '', label: 'Todos' }]; // Se actualizará dinámicamente

interface FiltersState {
  direccion: string
  gerencia: string
  departamento: string
  severidad: string
  tipoFecha: string
  fechaInicio: string
  fechaFin: string
  busqueda: string
}

export const LlegadasTardiasFilters: React.FC<LlegadasTardiasFiltersProps> = ({
  onFilterChange
}) => {
  const handleApply = useCallback((newFilters: FiltersState) => {
    onFilterChange(newFilters)
  }, [onFilterChange])

  const {
    pendingFilters,
    appliedFilters,
    hasPendingChanges,
    setPendingFilters,
    updatePendingFilter,
    applyFilters,
    resetToApplied,
    clearAll
  } = useManualFilters<FiltersState>({
    initialFilters: {
      direccion: '',
      gerencia: '',
      departamento: '',
      severidad: '',
      tipoFecha: '',
      fechaInicio: '',
      fechaFin: '',
      busqueda: ''
    },
    onApply: handleApply
  })

  const handleDireccionChange = (direccion: string) => {
    setPendingFilters(prev => ({
      ...prev,
      direccion,
      gerencia: '',
      departamento: ''
    }))
  }

  const handleGerenciaChange = (gerencia: string) => {
    setPendingFilters(prev => ({
      ...prev,
      gerencia,
      departamento: ''
    }))
  }

  const handleTipoFechaChange = (tipo: string) => {
    setPendingFilters(prev => {
      const next = { ...prev, tipoFecha: tipo }
      const hoy = new Date()
      const format = (d: Date) => d.toISOString().split('T')[0];
      let inicio = new Date(hoy)
      let fin = new Date(hoy)
      
      if (tipo === '7_dias') {
        inicio.setDate(hoy.getDate() - 7)
      } else if (tipo === '30_dias') {
        inicio.setDate(hoy.getDate() - 30)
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
      } else if (tipo === 'personalizado' || tipo === '') {
        next.fechaInicio = ''
        next.fechaFin = ''
        return next;
      }
      
      next.fechaInicio = format(inicio);
      next.fechaFin = format(fin);
      return next
    })
  }

  const hasActiveFilters = appliedFilters.direccion || appliedFilters.gerencia || appliedFilters.departamento || appliedFilters.severidad || appliedFilters.tipoFecha || appliedFilters.fechaInicio || appliedFilters.busqueda

  // Filtrar gerencias disponibles según dirección seleccionada
  const gerenciasFiltradas = pendingFilters.direccion
    ? mockGerencias.filter(g => g.value === '' || (GERENCIAS_POR_DIRECCION[pendingFilters.direccion] || []).includes(g.value))
    : mockGerencias

  // Obtener departamentos según la gerencia seleccionada
  const getDepartamentosDisponibles = () => {
    if (!pendingFilters.gerencia || pendingFilters.gerencia === '') {
      return [{ value: '', label: 'Todos' }]
    }
    return estructuraOrganizacional.departamentosPorGerencia[pendingFilters.gerencia as keyof typeof estructuraOrganizacional.departamentosPorGerencia] || [{ value: '', label: 'Todos' }]
  }

  const departamentosDisponibles = getDepartamentosDisponibles()

  return (
    <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center border border-amber-500/30">
              <Filter className="w-5 h-5 text-amber-500 dark:text-amber-200" />
            </div>
            <div>
              <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                Filtros de Tardanzas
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
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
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
                value={pendingFilters.busqueda}
                onChange={(e) => updatePendingFilter('busqueda', e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-600 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50"
              />
              {pendingFilters.busqueda && (
                <button
                  onClick={() => updatePendingFilter('busqueda', '')}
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
              className="bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 appearance-none cursor-pointer min-w-[140px]"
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
              className="bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 appearance-none cursor-pointer min-w-[140px]"
            >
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
              onChange={(e) => updatePendingFilter('departamento', e.target.value)}
              disabled={!pendingFilters.gerencia || pendingFilters.gerencia === ''}
              className="bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 appearance-none cursor-pointer min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {departamentosDisponibles.map(departamento => (
                <option key={departamento.value} value={departamento.value}>
                  {departamento.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Severidad */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <select
              value={pendingFilters.severidad || ''}
              onChange={(e) => updatePendingFilter('severidad', e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="">Todas las severidades</option>
              <option value="leve">Leve (≤15 min)</option>
              <option value="moderada">Moderada (16-60 min)</option>
              <option value="severa">Severa (&gt;60 min)</option>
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
              className="bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-10 pr-8 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-slate-200 dark:hover:bg-slate-700 appearance-none cursor-pointer min-w-[140px]"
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
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">De:</span>
                </div>
                <input
                  type="date"
                  value={pendingFilters.fechaInicio}
                  onChange={(e) => updatePendingFilter('fechaInicio', e.target.value)}
                  className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-9 pr-4 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[130px]"
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">A:</span>
                </div>
                <input
                  type="date"
                  value={pendingFilters.fechaFin}
                  onChange={(e) => updatePendingFilter('fechaFin', e.target.value)}
                  className="bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-xl pl-9 pr-4 py-3 text-sm text-slate-600 dark:text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 hover:bg-[var(--foreground-subtle)]/60 hover:border-slate-500/50 appearance-none cursor-pointer min-w-[130px]"
                />
              </div>
            </>
          )}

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
                className="bg-gradient-to-r from-emerald-600/80 to-emerald-500/80 border border-emerald-500/50 rounded-xl px-4 py-3 text-xs text-slate-700 dark:text-white hover:from-emerald-500 hover:to-emerald-400 transition-all duration-300 font-mono font-bold tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <Check className="w-4 h-4" />
                <span>Aplicar Filtros</span>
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
              {appliedFilters.direccion && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-indigo-300">
                    Dirección: {getDireccionLabel(appliedFilters.direccion)}
                  </span>
                </div>
              )}
              {appliedFilters.gerencia && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Gerencia: {mockGerencias.find(g => g.value === appliedFilters.gerencia)?.label}
                  </span>
                </div>
              )}
              {appliedFilters.departamento && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Departamento: {departamentosDisponibles.find(d => d.value === appliedFilters.departamento)?.label}
                  </span>
                </div>
              )}
              {appliedFilters.severidad && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-rose-500/20 to-orange-500/20 border border-rose-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-rose-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                    Severidad: {appliedFilters.severidad === 'leve' ? 'Leve (≤15 min)' : appliedFilters.severidad === 'moderada' ? 'Moderada (16-60 min)' : 'Severa (>60 min)'}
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
              {appliedFilters.busqueda && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-500/30 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Búsqueda: "{appliedFilters.busqueda}"
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LlegadasTardiasFilters

"use client";

import React, { useState, useMemo } from 'react';
import { TarjetaTiempo } from '@/types/employee';
import { TarjetaTiempoTableSkeleton } from '@/components/ui/SkeletonLoader';
import { HorizontalScrollWrapper } from '@/components/ui/HorizontalScrollWrapper';
import { getDireccionLabel } from '@/constants/organizacion';

type SortField = 'name' | 'id' | 'direccion' | 'organization' | 'estado' | 'fecha' | 'entrada' | 'salida' | 'horasTrabajadas' | 'registros';
type SortDirection = 'asc' | 'desc';

interface TarjetaTiempoTableProps {
  data: TarjetaTiempo[];
  loading?: boolean;
  onRowClick?: (record: TarjetaTiempo) => void;
}

export const TarjetaTiempoTable: React.FC<TarjetaTiempoTableProps> = ({ 
  data, 
  loading = false,
  onRowClick
}) => {
  // Mostrar skeleton durante carga
  if (loading) {
    return <TarjetaTiempoTableSkeleton rows={10} />;
  }
  const [sortField, setSortField] = useState<SortField>('fecha');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Función para ordenar datos
  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'name':
          comparison = a.employee.name.localeCompare(b.employee.name);
          break;
        case 'id':
          comparison = a.employee.id.localeCompare(b.employee.id);
          break;
        case 'organization':
          comparison = a.employee.organization.localeCompare(b.employee.organization);
          break;
        case 'direccion':
          comparison = (a.employee.direccion || '').localeCompare(b.employee.direccion || '');
          break;
        case 'estado':
          comparison = a.estado.localeCompare(b.estado);
          break;
        case 'fecha':
          comparison = (a.fecha || '').localeCompare(b.fecha || '');
          if (comparison === 0) {
            comparison = a.employee.name.localeCompare(b.employee.name);
          }
          break;
        case 'entrada':
          comparison = (a.entrada || '').localeCompare(b.entrada || '');
          break;
        case 'salida':
          comparison = (a.salida || '').localeCompare(b.salida || '');
          break;
        case 'horasTrabajadas':
          comparison = a.horasTrabajadas - b.horasTrabajadas;
          break;
        case 'registros':
          comparison = a.registros - b.registros;
          break;
        default:
          comparison = 0;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [data, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Cambiar dirección si es el mismo campo
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Nuevo campo, dirección ascendente
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <span className="text-slate-400 dark:text-slate-500">↕</span>;
    }
    return sortDirection === 'asc' ? <span className="text-blue-500 dark:text-blue-200">↑</span> : <span className="text-blue-500 dark:text-blue-200">↓</span>;
  };

  const getEstadoBadge = (estado: string) => {
    const estadoConfig = {
      'Normal': {
        bg: 'from-emerald-50 dark:from-emerald-500/15 via-[var(--kpi-emerald-bg)]/50 to-transparent',
        border: 'border-emerald-200 dark:border-emerald-500/40',
        text: 'text-emerald-700 dark:text-emerald-300',
        icon: '✓',
        iconBg: 'bg-[var(--kpi-emerald-icon)]',
        glow: 'shadow-[var(--kpi-emerald-glow)]'
      },
      'Tarde': {
        bg: 'from-amber-50 dark:from-amber-500/15 via-[var(--kpi-amber-bg)]/50 to-transparent',
        border: 'border-amber-200 dark:border-amber-500/40',
        text: 'text-amber-700 dark:text-amber-300',
        icon: '⏱',
        iconBg: 'bg-[var(--kpi-amber-icon)]',
        glow: 'shadow-[var(--kpi-amber-glow)]'
      },
      'Ausente': {
        bg: 'from-red-50 dark:from-rose-500/15 via-[var(--kpi-rose-bg)]/50 to-transparent',
        border: 'border-red-200 dark:border-rose-500/40',
        text: 'text-red-700 dark:text-rose-300',
        icon: '✕',
        iconBg: 'bg-[var(--kpi-rose-icon)]',
        glow: 'shadow-[var(--kpi-rose-glow)]'
      }
    };
    
    const config = estadoConfig[estado as keyof typeof estadoConfig] || estadoConfig['Ausente'];
    
    return (
      <div className="group relative">
        {/* Efecto de glow */}
        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${config.bg} opacity-0 group-hover:opacity-100 transition-all duration-500 blur-xl`}></div>
        
        {/* Badge principal */}
        <div className={`relative inline-flex items-center gap-3 px-4 py-2.5 bg-gradient-to-r ${config.bg} border ${config.border} rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-lg ${config.glow} cursor-pointer`}>
          {/* Icono animado */}
          <div className={`relative w-6 h-6 ${config.iconBg} rounded-full flex items-center justify-center shadow-sm`}>
            <span className="text-slate-700 dark:text-white text-xs font-bold">{config.icon}</span>
            {/* Efecto de pulso */}
            <div className={`absolute inset-0 ${config.iconBg} rounded-full animate-ping opacity-20`}></div>
          </div>
          
          {/* Texto del estado */}
          <div className="flex flex-col">
            <span className={`text-sm font-bold ${config.text} leading-tight`}>
              {estado === 'Normal' ? 'A Tiempo' : estado === 'Tarde' ? 'Tardanza' : 'Ausente'}
            </span>
            <span className={`text-xs ${config.text} opacity-70 font-medium`}>
              {estado === 'Normal' ? 'Presente' : estado === 'Tarde' ? 'Retrasado' : 'Falta'}
            </span>
          </div>
          
          {/* Indicador de estado */}
          <div className="flex items-center gap-1">
            <div className={`w-1.5 h-1.5 ${config.iconBg} rounded-full animate-pulse`}></div>
            <div className={`w-1.5 h-1.5 ${config.iconBg} rounded-full animate-pulse delay-75`}></div>
            <div className={`w-1.5 h-1.5 ${config.iconBg} rounded-full animate-pulse delay-150`}></div>
          </div>
        </div>
      </div>
    );
  };

  const getOrgTag = (organization: string) => {
    const parts = organization.split('>').map(part => part.trim());
    const gerencia = parts[1] || '';
    const departamento = parts[2] || '';
    
    return (
      <div className="max-w-xs">
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-lg">
          <span className="text-xs text-slate-400 font-medium">{gerencia}</span>
          <span className="text-slate-400 dark:text-slate-500 text-xs">•</span>
          <span className="text-xs text-slate-400 dark:text-slate-500">{departamento}</span>
        </div>
      </div>
    );
  };

  const formatHoras = (horas: number) => {
    if (horas === 0) return '0:00';
    const horasEnteras = Math.floor(horas);
    const minutos = Math.round((horas - horasEnteras) * 60);
    return `${horasEnteras}:${minutos.toString().padStart(2, '0')}`;
  };

  const getRegistrosPill = (registros: number) => {
    if (registros === 0) {
      return <span className="text-slate-400 dark:text-slate-500 text-xs font-medium">Sin registros</span>;
    }
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-100 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/40 rounded-full">
        <span className="w-1.5 h-1.5 bg-[var(--kpi-blue-icon)] rounded-full animate-pulse"></span>
        <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
          {registros} {registros === 1 ? 'marcaje' : 'marcajes'}
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="animate-pulse">
            <div className="h-4 bg-gradient-to-r from-slate-200 dark:from-slate-600 to-slate-700 rounded-lg w-80"></div>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-12 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80 rounded-xl border border-gray-100 dark:border-slate-800/30"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400 flex items-center gap-2">
            <span className="text-lg">🃏</span>
            TARJETA DE REGISTRO DE TIEMPO
          </h3>
        </div>
        <div className="p-20 text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-slate-400 dark:text-slate-500">📋</span>
          </div>
          <div className="text-slate-400 text-sm font-medium mb-2">No se encontraron registros</div>
          <div className="text-slate-400 dark:text-slate-500 text-xs">Intenta ajustar los filtros para ver resultados</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80 flex justify-between items-center">
        <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400 flex items-center gap-2">
          <span className="text-lg">🃏</span>
          TARJETA DE REGISTRO DE TIEMPO
        </h3>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
            {data.length} {data.length === 1 ? 'registro' : 'registros'}
          </span>
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* Table */}
      <HorizontalScrollWrapper>
        <table className="w-full min-w-[1400px]">
          <thead>
            <tr className="bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-slate-200 dark:to-slate-800/40 sticky top-0 z-10 border-b border-gray-200 dark:border-slate-700/50">
              <th 
                onClick={() => handleSort('name')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  EMPLEADO
                  <span className="text-slate-400">{getSortIcon('name')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('id')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  ID
                  <span className="text-slate-400">{getSortIcon('id')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('direccion')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  DIRECCIÓN
                  <span className="text-slate-400">{getSortIcon('direccion')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('organization')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  ORGANIZACIÓN
                  <span className="text-slate-400">{getSortIcon('organization')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('estado')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  ESTADO
                  <span className="text-slate-400">{getSortIcon('estado')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('fecha')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  FECHA
                  <span className="text-slate-400">{getSortIcon('fecha')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('entrada')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  ENTRADA
                  <span className="text-slate-400">{getSortIcon('entrada')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('salida')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  SALIDA
                  <span className="text-slate-400">{getSortIcon('salida')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('horasTrabajadas')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  HORAS
                  <span className="text-slate-400">{getSortIcon('horasTrabajadas')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('registros')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  REGISTROS
                  <span className="text-slate-400">{getSortIcon('registros')}</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((empleado, index) => (
              <tr 
                key={`${empleado.employee.id}-${index}`} 
                className={`border-b border-gray-100 dark:border-slate-800/30 hover:bg-gradient-to-r hover:from-slate-700/10 hover:to-slate-800/10 transition-all duration-200 group ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
                onClick={() => onRowClick && onRowClick(empleado)}
              >
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 dark:from-slate-600 to-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-white group-hover:from-[var(--kpi-blue-icon)] group-hover:to-[var(--kpi-blue-text)] transition-all duration-200">
                      {empleado.employee.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-sm font-semibold text-slate-600 dark:text-slate-200">
                      {empleado.employee.name}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-slate-600/40 rounded-lg">
                    <span className="text-sm font-mono text-slate-700 dark:text-white">
                      {empleado.employee.id}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                    <span className="text-xs font-medium text-indigo-300">
                      {empleado.employee.direccion ? getDireccionLabel(empleado.employee.direccion) : '—'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  {getOrgTag(empleado.employee.organization)}
                </td>
                <td className="px-6 py-3">
                  {getEstadoBadge(empleado.estado)}
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center px-2 py-1 bg-slate-200/30 dark:bg-slate-300 dark:bg-slate-700/30 border border-slate-600/40 rounded-lg">
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-300">
                      {empleado.fecha ? empleado.fecha.replace(/-/g, '/') : '—'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                    <span className="text-sm font-mono text-emerald-700 dark:text-emerald-300 font-medium">
                      {empleado.entrada}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                    <span className="text-sm font-mono text-emerald-700 dark:text-emerald-300 font-medium">
                      {empleado.salida}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <span className="text-sm font-mono text-blue-700 dark:text-blue-300 font-semibold">
                      {formatHoras(empleado.horasTrabajadas)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  {getRegistrosPill(empleado.registros)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </HorizontalScrollWrapper>
    </div>
  );
};

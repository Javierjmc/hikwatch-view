"use client";

import React, { useState, useMemo } from 'react';
import { getDireccionLabel } from '@/constants/organizacion';
import { HorizontalScrollWrapper } from '@/components/ui/HorizontalScrollWrapper';

interface LlegadasTardiasRecord {
  id: string;
  nombre: string;
  direccion?: string;
  organizacion: string;
  turno: string;
  fecha: string;
  entradaReal: string;
  salidaReal: string;
  horaNormal: string;
  tardanza: string;
}

type SortField = 'nombre' | 'id' | 'direccion' | 'organizacion' | 'turno' | 'horaNormal' | 'entradaReal' | 'salidaReal' | 'tardanza' | 'fecha';
type SortDirection = 'asc' | 'desc';

interface LlegadasTardiasTableProps {
  data: LlegadasTardiasRecord[];
  loading?: boolean;
  onRowClick?: (record: LlegadasTardiasRecord) => void;
}

export const LlegadasTardiasTable: React.FC<LlegadasTardiasTableProps> = ({ 
  data, 
  loading = false,
  onRowClick
}) => {
  const [sortField, setSortField] = useState<SortField>('fecha');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Función para ordenar datos
  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'nombre':
          comparison = a.nombre.localeCompare(b.nombre);
          break;
        case 'id':
          comparison = a.id.localeCompare(b.id);
          break;
        case 'direccion':
          comparison = (a.direccion || '').localeCompare(b.direccion || '');
          break;
        case 'organizacion':
          comparison = a.organizacion.localeCompare(b.organizacion);
          break;
        case 'turno':
          comparison = a.turno.localeCompare(b.turno);
          break;
        case 'horaNormal':
          comparison = a.horaNormal.localeCompare(b.horaNormal);
          break;
        case 'entradaReal':
          comparison = a.entradaReal.localeCompare(b.entradaReal);
          break;
        case 'salidaReal':
          comparison = a.salidaReal.localeCompare(b.salidaReal);
          break;
        case 'fecha':
          comparison = a.fecha.localeCompare(b.fecha);
          if (comparison === 0) {
            comparison = a.nombre.localeCompare(b.nombre);
          }
          break;
        case 'tardanza':
          // Convertir tardanza (HH:MM) a minutos para comparar
          const aMinutes = parseInt(a.tardanza.split(':')[0]) * 60 + parseInt(a.tardanza.split(':')[1]);
          const bMinutes = parseInt(b.tardanza.split(':')[0]) * 60 + parseInt(b.tardanza.split(':')[1]);
          comparison = aMinutes - bMinutes;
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

  const getTardanzaBadge = (tardanza: string) => {
    const tardanzaMinutos = parseInt(tardanza.split(':')[0]) * 60 + parseInt(tardanza.split(':')[1]);
    let config = {
      bg: 'from-cyan-500/10 to-cyan-600/10',
      border: 'border-cyan-500/20',
      text: 'text-cyan-300',
      dot: 'bg-cyan-400',
      label: 'Leve'
    };
    
    if (tardanzaMinutos > 60) {
      config = {
        bg: 'from-red-500/10 to-rose-600/10',
        border: 'border-red-500/20',
        text: 'text-red-700 dark:text-rose-300',
        dot: 'bg-red-400',
        label: 'Severa'
      };
    } else if (tardanzaMinutos > 15) {
      config = {
        bg: 'from-amber-500/10 to-orange-600/10',
        border: 'border-amber-500/20',
        text: 'text-amber-700 dark:text-amber-300',
        dot: 'bg-amber-400',
        label: 'Moderada'
      };
    }
    
    return (
      <div className="group relative inline-flex items-center gap-3 px-4 py-2 bg-gradient-to-r ${config.bg} border ${config.border} rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg">
        <div className="flex items-center gap-2">
          <div className={`w-5 h-5 ${config.dot} rounded-full flex items-center justify-center`}>
            <span className="text-slate-700 dark:text-white text-xs font-bold">⏱</span>
          </div>
          <div className="flex flex-col">
            <span className={`text-xs font-bold ${config.text}`}>
              {tardanza}
            </span>
            <span className={`text-xs ${config.text} opacity-70`}>
              {config.label}
            </span>
          </div>
        </div>
        <div className={`absolute inset-0 ${config.dot} rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
      </div>
    );
  };

  const getOrgTag = (organization: string) => {
    const parts = organization.split('>').map(part => part.trim());
    const gerencia = parts[1] || '';
    const departamento = parts[2] || '';
    
    return (
      <div className="max-w-xs">
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-slate-600/40 rounded-lg">
          <span className="text-xs text-slate-700 dark:text-white font-medium">{gerencia}</span>
          <span className="text-slate-400 dark:text-slate-500 text-xs">•</span>
          <span className="text-xs text-slate-400">{departamento}</span>
        </div>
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
            <span className="text-lg">⏰</span>
            INFORME DE LLEGADA TARDÍA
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
      {/* Table */}
      <HorizontalScrollWrapper>
        <table className="w-full min-w-[1400px]">
          <thead>
            <tr className="bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-slate-200 dark:to-slate-800/40 sticky top-0 z-10 border-b border-gray-200 dark:border-slate-700/50">
              <th 
                onClick={() => handleSort('nombre')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  EMPLEADO
                  <span className="text-slate-400">{getSortIcon('nombre')}</span>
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
                onClick={() => handleSort('organizacion')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  ORGANIZACIÓN
                  <span className="text-slate-400">{getSortIcon('organizacion')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('turno')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  TURNO
                  <span className="text-slate-400">{getSortIcon('turno')}</span>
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
                onClick={() => handleSort('horaNormal')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  H. NORMAL
                  <span className="text-slate-400">{getSortIcon('horaNormal')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('entradaReal')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  ENTRADA REAL
                  <span className="text-slate-400">{getSortIcon('entradaReal')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('salidaReal')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  SALIDA REAL
                  <span className="text-slate-400">{getSortIcon('salidaReal')}</span>
                </div>
              </th>
              <th 
                onClick={() => handleSort('tardanza')}
                className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-2">
                  TARDANZA
                  <span className="text-slate-400">{getSortIcon('tardanza')}</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((empleado, index) => (
              <tr 
                key={`${empleado.id}-${empleado.fecha}-${index}`} 
                className={`border-b border-gray-100 dark:border-slate-800/30 hover:bg-gradient-to-r hover:from-slate-700/10 hover:to-slate-800/10 transition-all duration-200 group ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
                onClick={() => onRowClick && onRowClick(empleado)}
              >
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 dark:from-slate-600 to-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-white group-hover:from-amber-600 group-hover:to-amber-700 transition-all duration-200">
                      {empleado.nombre.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-sm font-semibold text-slate-600 dark:text-slate-200">
                      {empleado.nombre}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-slate-600/40 rounded-lg">
                    <span className="text-sm font-mono text-slate-700 dark:text-white">
                      {empleado.id}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                    <span className="text-xs font-medium text-indigo-300">
                      {empleado.direccion ? getDireccionLabel(empleado.direccion) : '—'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  {getOrgTag(empleado.organizacion)}
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--foreground-muted)]/10 border border-slate-600/20 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-400 rounded-full"></span>
                    <span className="text-sm font-medium text-slate-700 dark:text-white">
                      {empleado.turno}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-slate-600/40 rounded-lg">
                    <span className="text-xs font-mono text-slate-700 dark:text-white">
                      {empleado.fecha}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                    <span className="text-sm font-mono text-emerald-700 dark:text-emerald-300 font-medium">
                      {empleado.horaNormal}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                    <span className="text-sm font-mono text-amber-700 dark:text-amber-300 font-medium">
                      {empleado.entradaReal}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                    <span className="text-sm font-mono text-amber-700 dark:text-amber-300 font-medium">
                      {empleado.salidaReal}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div className="relative">
                    {getTardanzaBadge(empleado.tardanza)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </HorizontalScrollWrapper>
    </div>
  );
};

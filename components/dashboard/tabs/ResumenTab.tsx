"use client";

import React from 'react';
import AsistenciaTrendChart from '../charts/AsistenciaTrendChart';
import DepartmentDistributionChart from '../charts/DepartmentDistributionChart';
import DistribucionAsistenciaChart from '../charts/DistribucionAsistenciaChart';
import DistribucionHorasChart from '../charts/DistribucionHorasChart';
import HorarioLlegadaChart from '../charts/HorarioLlegadaChart';
import AsistenciaGerenciaChart from '../charts/AsistenciaGerenciaChart';
import TopTardanzasChart from '../charts/TopTardanzasChart';
import Top10HorasChart from '../charts/Top10HorasChart';

export const ResumenTab: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Primera fila de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Distribución de Asistencia */}
        <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center border border-emerald-500/30">
                  <span className="text-lg">📊</span>
                </div>
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Distribución de Asistencia
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Estado general de empleados
                  </div>
                </div>
              </div>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="relative p-6">
            <div className="h-64">
              <DistribucionAsistenciaChart />
            </div>
          </div>
        </div>
        
        {/* Distribución de Horas Trabajadas */}
        <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center border border-blue-500/30">
                  <span className="text-lg">⏱</span>
                </div>
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Horas Trabajadas
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Distribución por empleado
                  </div>
                </div>
              </div>
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="relative p-6">
            <div className="h-64">
              <DistribucionHorasChart />
            </div>
          </div>
        </div>
        
        {/* Horario de Llegada */}
        <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center border border-amber-500/30">
                  <span className="text-lg">🕐</span>
                </div>
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Horario de Llegada
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Distribución por hora
                  </div>
                </div>
              </div>
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="relative p-6">
            <div className="h-64">
              <HorarioLlegadaChart />
            </div>
          </div>
        </div>
      </div>

      {/* Segunda fila de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asistencia por Gerencia */}
        <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-violet-600/20 flex items-center justify-center border border-purple-500/30">
                  <span className="text-lg">🏢</span>
                </div>
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Asistencia por Gerencia
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Desempeño por departamento
                  </div>
                </div>
              </div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="relative p-6">
            <div className="h-64">
              <AsistenciaGerenciaChart />
            </div>
          </div>
        </div>
        
        {/* Top Tardanzas */}
        <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-600/20 flex items-center justify-center border border-red-500/30">
                  <span className="text-lg">⏰</span>
                </div>
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Llegadas Tardías
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Top empleados con retrasos
                  </div>
                </div>
              </div>
              <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="relative p-6">
            <div className="h-64">
              <TopTardanzasChart />
            </div>
          </div>
        </div>
      </div>

      {/* Tercera fila - Top 10 Más Horas Trabajadas */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center border border-cyan-500/30">
                <span className="text-lg">🏆</span>
              </div>
              <div>
                <div className="text-xs font-bold tracking-wider uppercase text-slate-400">
                  Top 10 Más Horas
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Empleados con mayor dedicación
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="h-64">
            <Top10HorasChart />
          </div>
        </div>
      </div>
    </div>
  );
};

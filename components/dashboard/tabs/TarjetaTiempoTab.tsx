"use client";

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { TarjetaTiempoFilters } from '../TarjetaTiempoFilters';
import { TarjetaTiempoCharts } from '../TarjetaTiempoCharts';
import { TarjetaTiempoTable } from '../TarjetaTiempoTable';
import { TarjetaTiempoPagination } from '../TarjetaTiempoPagination';
import { UniversalPagination } from '../UniversalPagination';
import { RecordDetailModal } from '../RecordDetailModal';
import { tarjetaTiempoData, getFilteredTarjetaTiempo } from '@/data/tarjetaTiempoData';
import { FiltrosTab, TarjetaTiempo } from '@/types/employee';
import { hikCentralService } from '@/services/hikcentral';
import { useTarjetaTiempoFilters, useGlobalCacheStats } from '@/hooks/useDynamicFilters';
import { TarjetaTiempoTableSkeleton } from '@/components/ui/SkeletonLoader';
import { exportTarjetaTiempoToPDF, exportTarjetaTiempoToExcel } from '@/utils/exportUtils';
import { useDashboard } from '@/contexts/DashboardContext';
import { FileText, FileSpreadsheet } from 'lucide-react';

export const TarjetaTiempoTab: React.FC = () => {
  // Usar el nuevo sistema de filtros dinámicos
  const {
    data: filteredData,
    loading: dynamicLoading,
    error: dynamicError,
    filters: dynamicFilters,
    setFilters: setDynamicFilters,
    applyFilters,
    refresh,
    clearCache,
    cacheStats
  } = useTarjetaTiempoFilters({
    debounceMs: 0,
    autoLoad: false,
    cacheEnabled: true
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [useRealData, setUseRealData] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Contexto para datos base sin filtros
  const { setTarjetaTiempoBaseData } = useDashboard();

  // Sincronizar datos base con el contexto para PDF general
  useEffect(() => {
    if (filteredData.length > 0) {
      setTarjetaTiempoBaseData(filteredData);
    }
  }, [filteredData, setTarjetaTiempoBaseData]);

  // Estadísticas globales de caché
  const { getStats, getTotalMemoryUsage } = useGlobalCacheStats();

  // Obtener datos del servicio real o datos estáticos (mantener para compatibilidad)
  const fetchTarjetaTiempoData = useCallback(async () => {
    try {
      let data;
      if (useRealData) {
        // Intentar obtener datos reales del servicio
        data = await hikCentralService.getTarjetaTiempo(dynamicFilters);
      } else {
        // Usar datos estáticos como fallback
        data = getFilteredTarjetaTiempo(dynamicFilters);
      }

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar datos';
      console.error('Error fetching tarjeta tiempo:', err);
      // Fallback a datos estáticos
      return getFilteredTarjetaTiempo(dynamicFilters);
    }
  }, [dynamicFilters, useRealData]);

  const handleRowClick = (record: any) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRecord(null);
  };

  const handlePDFExport = async () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `tarjeta-tiempo-hikwatch-${timestamp}.pdf`;

    try {
      setIsExporting(true);
      await exportTarjetaTiempoToPDF(filteredData, dynamicFilters, filename);
      console.log('PDF de tarjeta de tiempo exportado exitosamente');
    } catch (error) {
      console.error('Error exportando PDF de tarjeta de tiempo:', error);
      alert('Error al exportar PDF. Intente nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExcelExport = () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `tarjeta-tiempo-hikwatch-${timestamp}.xlsx`;

    try {
      setIsExportingExcel(true);
      exportTarjetaTiempoToExcel(filteredData, dynamicFilters, filename);
      console.log('Excel de tarjeta de tiempo exportado exitosamente');
    } catch (error) {
      console.error('Error exportando Excel de tarjeta de tiempo:', error);
      alert('Error al exportar Excel. Intente nuevamente.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Calcular paginación
  const totalPages = Math.ceil(filteredData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = useMemo(() => {
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, startIndex, pageSize]);

  // Aplicar filtros manualmente (carga datos)
  const handleFiltersChange = useCallback((newFilters: FiltrosTab) => {
    applyFilters(newFilters);
    setCurrentPage(1);
  }, [applyFilters]);

  // Verificar si hay filtros aplicados
  const hasAppliedFilters = useMemo(() => {
    return Object.values(dynamicFilters).some(value =>
      value !== undefined && value !== '' && value !== null
    );
  }, [dynamicFilters]);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // Obtener lista de gerencias y departamentos únicos
  const gerencias = useMemo(() => {
    const uniqueGerencias = new Set(
      tarjetaTiempoData.map(item => item.employee.gerencia).filter((g): g is string => Boolean(g))
    );
    return Array.from(uniqueGerencias);
  }, []);

  const departamentos = useMemo(() => {
    const uniqueDepartamentos = new Set(
      tarjetaTiempoData.map(item => item.employee.department).filter((d): d is string => Boolean(d))
    );
    return Array.from(uniqueDepartamentos);
  }, []);

  return (
    <div className="space-y-6">
      {/* Error handling */}
      {dynamicError && (
        <div className="group relative bg-gradient-to-br from-red-900/20 to-rose-900/20 border border-red-500/30 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-red-500/40">
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-600/20 flex items-center justify-center border border-red-500/30">
                  <span className="text-lg">⚠️</span>
                </div>
                <div>
                  <h4 className="text-red-500 dark:text-rose-200 font-semibold text-sm">Error al cargar datos</h4>
                  <p className="text-red-700 dark:text-rose-300 text-xs mt-1 opacity-80">{dynamicError}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={refresh}
                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 text-slate-700 dark:text-white text-xs rounded-xl hover:from-red-700 hover:to-rose-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Reintentar</span>
                  </div>
                </button>
                <button
                  onClick={() => setUseRealData(!useRealData)}
                  className="px-4 py-2 bg-gradient-to-r from-slate-200 dark:from-slate-600 to-slate-700 text-slate-700 dark:text-white text-xs rounded-xl hover:from-slate-700 hover:to-slate-800 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                    <span>{useRealData ? 'Usar datos demo' : 'Usar datos reales'}</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros Reactivos */}
      <TarjetaTiempoFilters
        filters={dynamicFilters}
        onFiltersChange={handleFiltersChange}
        gerencias={gerencias}
        departamentos={departamentos}
      />

      {/* Gráficos - Solo mostrar si hay filtros aplicados */}
      {hasAppliedFilters && <TarjetaTiempoCharts data={filteredData} />}

      {/* Tabla con Paginación - Solo mostrar si hay filtros aplicados */}
      {hasAppliedFilters ? (
        <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden">
          {/* Header con botones de exportación */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/40">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${
                dynamicLoading ? 'bg-yellow-400' :
                dynamicError ? 'bg-red-400' :
                filteredData.length > 0 ? 'bg-green-400' : 'bg-gray-400'
              }`}></div>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                {dynamicLoading ? 'Cargando...' :
                 dynamicError ? 'Error' :
                 `${filteredData.length} registros`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePDFExport}
                disabled={isExporting}
                className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-600/80 to-rose-600/80 border border-red-500/50 rounded-xl hover:from-red-500 hover:to-rose-500 transition-all duration-300 font-mono font-bold tracking-wider uppercase text-xs text-slate-700 dark:text-white shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Exportar a PDF"
              >
                <FileText className={`w-4 h-4 ${isExporting ? 'animate-pulse' : ''}`} />
                <span>{isExporting ? 'Exportando...' : 'PDF'}</span>
              </button>
              <button
                onClick={handleExcelExport}
                disabled={isExportingExcel}
                className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-600/80 to-emerald-600/80 border border-green-500/50 rounded-xl hover:from-green-500 hover:to-emerald-500 transition-all duration-300 font-mono font-bold tracking-wider uppercase text-xs text-slate-700 dark:text-white shadow-lg shadow-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Exportar a Excel"
              >
                <FileSpreadsheet className={`w-4 h-4 ${isExportingExcel ? 'animate-pulse' : ''}`} />
                <span>{isExportingExcel ? 'Exportando...' : 'Excel'}</span>
              </button>
            </div>
          </div>
          <TarjetaTiempoTable data={paginatedData} loading={dynamicLoading} onRowClick={handleRowClick} />
          <UniversalPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredData.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            loading={dynamicLoading}
            showPageSizeSelector={true}
          />
        </div>
      ) : (
        <div className="relative bg-gradient-to-br from-white dark:from-slate-800/40 to-slate-900/40 border border-gray-200 dark:border-slate-700/50 rounded-2xl p-12 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-500/10 to-transparent rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative flex flex-col items-center justify-center text-center space-y-6">
            {/* Icon */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl animate-pulse"></div>
              <div className="relative w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-slate-700/50 shadow-xl">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
            </div>

            {/* Text content */}
            <div className="space-y-3 max-w-md">
              <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-200">
                Aplica filtros para ver los datos
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Selecciona una persona, <span className="text-indigo-400 font-medium">dirección</span>, <span className="text-blue-500 dark:text-blue-200 font-medium">gerencia</span>, <span className="text-purple-500 dark:text-purple-200 font-medium">departamento</span>, y/o rango de <span className="text-pink-400 font-medium">fecha</span> y presiona "Aplicar Filtros" para visualizar la información.
              </p>
            </div>

            {/* Quick tip */}
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-200 dark:bg-slate-800/60 rounded-full border border-gray-200 dark:border-slate-700/50">
              <svg className="w-4 h-4 text-amber-500 dark:text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs text-slate-400">Tip: Usa el botón verde "Aplicar Filtros" después de seleccionar</span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalles */}
      <RecordDetailModal
        isOpen={isModalOpen}
        onClose={closeModal}
        record={selectedRecord}
        recordType="tarjetaTiempo"
      />

      {/* Panel de estadísticas y control del sistema */}
      <div className="space-y-4">
        {/* Cache Statistics */}
        <div className="group relative bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-gray-200 dark:border-slate-700/50 rounded-xl overflow-hidden backdrop-blur-sm transition-all duration-300 hover:border-gray-200 dark:border-slate-700/50 hover:shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                Estadísticas de Caché
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={refresh}
                  className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-lg text-xs text-blue-700 dark:text-blue-300 hover:bg-blue-500/30 transition-colors duration-200"
                >
                  Refrescar
                </button>
                <button
                  onClick={clearCache}
                  className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-lg text-xs text-red-700 dark:text-rose-300 hover:bg-red-500/30 transition-colors duration-200"
                >
                  Limpiar Caché
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-100 dark:bg-slate-800/30 rounded-lg p-2">
                <div className="text-slate-400 mb-1">Entradas</div>
                <div className="text-slate-600 dark:text-slate-200 font-mono font-semibold">{cacheStats.size}</div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800/30 rounded-lg p-2">
                <div className="text-slate-400 mb-1">Hit Rate</div>
                <div className="text-slate-600 dark:text-slate-200 font-mono font-semibold">{(cacheStats.hitRate * 100).toFixed(1)}%</div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800/30 rounded-lg p-2">
                <div className="text-slate-400 mb-1">Memoria</div>
                <div className="text-slate-600 dark:text-slate-200 font-mono font-semibold">{(cacheStats.memoryUsage / 1024).toFixed(1)}KB</div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-800/30 rounded-lg p-2">
                <div className="text-slate-400 mb-1">Datos</div>
                <div className="text-slate-600 dark:text-slate-200 font-mono font-semibold">{filteredData.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Data source and system status */}
        <div className="flex justify-center gap-4">
          <div className="group relative inline-flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-gray-200 dark:border-slate-700/50 rounded-full backdrop-blur-sm transition-all duration-300 hover:border-gray-200 dark:border-slate-700/50 hover:shadow-lg">
            <div className="w-2 h-2 rounded-full animate-pulse transition-colors duration-300 group-hover:scale-125">
              <span className={`inline-block w-full h-full rounded-full ${useRealData ? 'bg-red-400' : 'bg-yellow-400'
                }`}></span>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono font-medium transition-colors duration-300 group-hover:text-slate-400">
              {useRealData ? 'Datos reales' : 'Datos demo'}
            </span>
          </div>

          <div className="group relative inline-flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-gray-200 dark:border-slate-700/50 rounded-full backdrop-blur-sm transition-all duration-300 hover:border-gray-200 dark:border-slate-700/50 hover:shadow-lg">
            <div className="w-2 h-2 rounded-full animate-pulse transition-colors duration-300 group-hover:scale-125">
              <span className={`inline-block w-full h-full rounded-full ${dynamicLoading ? 'bg-yellow-400' :
                  dynamicError ? 'bg-red-400' :
                    filteredData.length > 0 ? 'bg-green-400' : 'bg-gray-400'
                }`}></span>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono font-medium transition-colors duration-300 group-hover:text-slate-400">
              {dynamicLoading ? 'Cargando...' :
                dynamicError ? 'Error' :
                  filteredData.length > 0 ? 'Listo' :
                    'Esperando filtros'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

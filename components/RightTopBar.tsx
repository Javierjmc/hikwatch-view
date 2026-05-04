"use client";

import { useState } from 'react';
import { Calendar, Printer, FileText, FileSpreadsheet, Code, Download } from 'lucide-react';
import { ApiConfigModal } from './ApiConfigModal';
import { ThemeToggle } from './ThemeToggle';
import { HikCentralConfig } from '../types/api';
import { exportToPDF, exportToExcel, exportAusenciasToPDF, exportDashboardGeneralToPDF } from '../utils/exportUtils';
import { useDashboard } from '../contexts/DashboardContext';

export const RightTopBar = () => {
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [apiConfig, setApiConfig] = useState<HikCentralConfig | undefined>();
  const [isExporting, setIsExporting] = useState(false);
  const {
    filteredData, hierarchicalData, statistics, filters, ausenciasFilters, hasAusenciasFilters, ausenciasFilteredData,
    // Datos base sin filtros de cada pestaña
    tarjetaTiempoBaseData, horasTrabajadasBaseData, llegadasTardiasBaseData, ausenciasBaseData
  } = useDashboard();

  const handlePrint = () => {
    window.print();
  };

  const handlePDF = async () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');

    try {
      setIsExporting(true);

      const filename = `dashboard-general-hikwatch-${timestamp}.pdf`;

      // Preparar datos de todas las pestañas
      const dashboardData = {
        tarjetaTiempo: tarjetaTiempoBaseData.length > 0 ? tarjetaTiempoBaseData : filteredData,
        horasTrabajadas: horasTrabajadasBaseData,
        llegadasTardias: llegadasTardiasBaseData,
        ausencias: ausenciasBaseData
      };

      await exportDashboardGeneralToPDF(dashboardData, filename);
      console.log('PDF general del dashboard exportado exitosamente');
    } catch (error) {
      console.error('Error exportando PDF:', error);
      alert('Error al exportar PDF. Intente nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExcel = async () => {
    try {
      setIsExporting(true);
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `dashboard-hikwatch-${timestamp}.xlsx`;
      
      // Convertir datos al formato esperado por la función de exportación
      const employeesForExport = filteredData.map(item => ({
        id: item.employee.id,
        name: item.employee.name,
        empresa: item.employee.gerencia || 'Desconocida',
        gerencia: item.employee.gerencia || 'Desconocida',
        departamento: item.employee.department || 'Desconocido',
        estado: (item.estado === 'Tarde' ? 'Tardanza' : item.estado) as 'Normal' | 'Ausente' | 'Tardanza',
        horasTrabajadas: item.horasTrabajadas,
        nivelTardanza: (item.estado === 'Tarde' ? 'Leve' : null) as 'Leve' | 'Moderado' | 'Severo' | 'Crítico' | null
      }));

      await exportToExcel(employeesForExport, hierarchicalData, statistics, filename);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error al exportar a Excel. Por favor, intente nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleAPI = () => {
    setIsApiModalOpen(true);
  };

  const handleSaveApiConfig = (config: HikCentralConfig) => {
    setApiConfig(config);
    console.log('API Configuration saved:', config);
    // TODO: Save to localStorage or state management
  };

  return (
    <>
      <nav className="flex items-center gap-2">         
          {/* Botones de acción con glassmorphism */}
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 glass rounded-lg hover:bg-white dark:bg-slate-100 dark:bg-slate-100 dark:bg-slate-900/80/10 transition-all duration-300 group"
            title="Imprimir dashboard"
          >
              <Printer className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:text-white transition-colors" />
              <span className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:text-white transition-colors font-medium">Imprimir</span>
          </button>        
          <button 
            onClick={handlePDF}
            disabled={isExporting}
            className="flex items-center gap-2 px-3 py-2 glass rounded-lg hover:bg-red-500/20 transition-all duration-300 group border border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Exportar a PDF"
          >
              <FileText className={`w-4 h-4 text-red-500 dark:text-rose-200 group-hover:text-red-700 dark:text-rose-300 transition-colors ${isExporting ? 'animate-pulse' : ''}`} />
              <span className="text-xs text-red-500 dark:text-rose-200 group-hover:text-red-700 dark:text-rose-300 transition-colors font-medium">
                {isExporting ? 'Exportando...' : 'PDF'}
              </span>
          </button>        
          <button 
            onClick={handleExcel}
            disabled={isExporting}
            className="flex items-center gap-2 px-3 py-2 glass rounded-lg hover:bg-emerald-500/20 transition-all duration-300 group border border-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Exportar a Excel"
          >
              <FileSpreadsheet className={`w-4 h-4 text-emerald-500 dark:text-emerald-200 group-hover:text-emerald-700 dark:text-emerald-300 transition-colors ${isExporting ? 'animate-pulse' : ''}`} />
              <span className="text-xs text-emerald-500 dark:text-emerald-200 group-hover:text-emerald-700 dark:text-emerald-300 transition-colors font-medium">
                {isExporting ? 'Exportando...' : 'Excel'}
              </span>
          </button>        
          {/*<button 
            onClick={handleAPI}
            className="flex items-center gap-2 px-3 py-2 glass rounded-lg hover:bg-blue-500/20 transition-all duration-300 group border border-blue-500/30"
            title="Configuración API"
          >
              <Code className="w-4 h-4 text-blue-500 dark:text-blue-200 group-hover:text-blue-700 dark:text-blue-300 transition-colors" />
              <span className="text-xs text-blue-500 dark:text-blue-200 group-hover:text-blue-700 dark:text-blue-300 transition-colors font-medium">API</span>
          </button>*/}

          {/* Separador */}
          <div className="h-6 w-px bg-gray-600 mx-1"></div>

          {/* Botón de tema */}
          <ThemeToggle />
      </nav>
      
      {/* API Configuration Modal */}
      <ApiConfigModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        onSave={handleSaveApiConfig}
        initialConfig={apiConfig}
      />
    </>
  );
}

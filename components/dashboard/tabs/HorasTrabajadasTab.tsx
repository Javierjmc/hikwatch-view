"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { HorasTrabajadasFilters } from './HorasTrabajadasFilters';
import { HorasTrabajadasCharts } from './HorasTrabajadasCharts';
import { HorasTrabajadasTable } from '../HorasTrabajadasTable';
import { UniversalPagination } from '../UniversalPagination';
import { RecordDetailModal } from '../RecordDetailModal';
import { useHorasTrabajadasFilters, useGlobalCacheStats } from '@/hooks/useDynamicFilters';
import { tarjetaTiempoData } from '@/data/tarjetaTiempoData';
import { useDashboard } from '@/contexts/DashboardContext';
import { exportHorasTrabajadasToPDF, exportHorasTrabajadasToExcel } from '@/utils/exportUtils';
import { FileText, FileSpreadsheet } from 'lucide-react';
import { useEffect } from 'react';

interface FiltersType {
  gerencia?: string;
  departamento?: string;
  fecha?: string;
  busqueda?: string;
}

export const HorasTrabajadasTab: React.FC = () => {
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
  } = useHorasTrabajadasFilters({
    debounceMs: 0,
    autoLoad: false,
    cacheEnabled: true
  });

  // Acceder al contexto del dashboard
  const { setHorasTrabajadasFilters, setHorasTrabajadasFilteredData, setHorasTrabajadasBaseData } = useDashboard();

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Sincronizar datos base con el contexto para PDF general
  // Usar datos estáticos (datosHoras) como fuente de datos sin filtros
  useEffect(() => {
    setHorasTrabajadasBaseData(datosHoras);
  }, [setHorasTrabajadasBaseData]);

  // Estadísticas globales de caché
  const { getStats, getTotalMemoryUsage } = useGlobalCacheStats();

  const handleFilterChange = (newFilters: any) => {
    setDynamicFilters(newFilters);
    // Sincronizar filtros con el contexto global
    setHorasTrabajadasFilters(newFilters);
  };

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
    const filename = `horas-trabajadas-hikwatch-${timestamp}.pdf`;
    
    try {
      setIsExporting(true);
      await exportHorasTrabajadasToPDF(transformedData, dynamicFilters, filename);
      console.log('PDF de horas trabajadas exportado exitosamente');
    } catch (error) {
      console.error('Error exportando PDF de horas trabajadas:', error);
      alert('Error al exportar PDF. Intente nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExcelExport = () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `horas-trabajadas-hikwatch-${timestamp}.xlsx`;
    
    try {
      setIsExportingExcel(true);
      exportHorasTrabajadasToExcel(transformedData, dynamicFilters, filename);
      console.log('Excel de horas trabajadas exportado exitosamente');
    } catch (error) {
      console.error('Error exportando Excel de horas trabajadas:', error);
      alert('Error al exportar Excel. Intente nuevamente.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Datos estáticos de ejemplo extendidos
  const datosHoras = [
    {
      id: "001",
      nombre: "Juan Pérez",
      organizacion: "Gerencia > TI > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "42:30",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "002",
      nombre: "María García", 
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "41:15",
      entrada: "08:15",
      salida: "17:30",
      tardanza: "1:15",
      horasAusente: "0:00"
    },
    {
      id: "003",
      nombre: "Carlos Rodríguez",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "35:00",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "7:30"
    },
    {
      id: "004",
      nombre: "Ana Martínez",
      organizacion: "Gerencia > TI > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "40:00",
      entrada: "07:45",
      salida: "16:45",
      tardanza: "0:00",
      horasAusente: "2:30"
    },
    {
      id: "005",
      nombre: "Luis Sánchez",
      organizacion: "Gerencia > Operaciones > Mantenimiento",
      direccion: "dir_servicios",
      total: "38:20",
      entrada: "08:20",
      salida: "17:20",
      tardanza: "1:40",
      horasAusente: "1:40"
    },
    {
      id: "006",
      nombre: "Patricia Díaz",
      organizacion: "Gerencia > TI > Soporte Técnico",
      direccion: "dir_operativa",
      total: "44:00",
      entrada: "07:50",
      salida: "16:50",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "007",
      nombre: "Roberto Morales",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "43:45",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "1:15"
    },
    {
      id: "008",
      nombre: "Laura Fernández",
      organizacion: "Gerencia > TI > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "42:30",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "009",
      nombre: "Miguel Ángel López",
      organizacion: "Gerencia > Operaciones > Mantenimiento",
      direccion: "dir_servicios",
      total: "39:00",
      entrada: "08:30",
      salida: "17:30",
      tardanza: "0:30",
      horasAusente: "2:00"
    },
    {
      id: "010",
      nombre: "Carmen Torres",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "42:30",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "011",
      nombre: "Diego Herrera",
      organizacion: "Gerencia > TI > Soporte Técnico",
      direccion: "dir_operativa",
      total: "36:00",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "4:30"
    },
    {
      id: "012",
      nombre: "Sofía Ramírez",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "42:30",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "013",
      nombre: "Andrés Gómez",
      organizacion: "Gerencia > TI > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "41:00",
      entrada: "08:10",
      salida: "17:10",
      tardanza: "0:10",
      horasAusente: "1:20"
    },
    {
      id: "014",
      nombre: "Mónica Silva",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "44:15",
      entrada: "07:55",
      salida: "16:55",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "015",
      nombre: "Fernando Castro",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "42:30",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },

    // Extensión de datos - 85+ registros adicionales
    {
      id: "016",
      nombre: "Javier Morales",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "41:00",
      entrada: "08:15",
      salida: "17:15",
      tardanza: "0:15",
      horasAusente: "2:30"
    },
    {
      id: "017",
      nombre: "Isabel Torres",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "44:00",
      entrada: "07:45",
      salida: "16:45",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "018",
      nombre: "Ricardo Méndez",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "38:30",
      entrada: "08:30",
      salida: "17:30",
      tardanza: "0:30",
      horasAusente: "3:30"
    },
    {
      id: "019",
      nombre: "Cecilia Vargas",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "43:15",
      entrada: "07:50",
      salida: "16:50",
      tardanza: "0:00",
      horasAusente: "1:15"
    },
    {
      id: "020",
      nombre: "Alberto Jiménez",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "40:00",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "2:30"
    },
    {
      id: "021",
      nombre: "Laura Castillo",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "45:00",
      entrada: "07:30",
      salida: "16:30",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "022",
      nombre: "Fernando Ortiz",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "39:45",
      entrada: "08:45",
      salida: "17:45",
      tardanza: "0:45",
      horasAusente: "2:15"
    },
    {
      id: "023",
      nombre: "Patricia Aguilar",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "42:30",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "024",
      nombre: "Luis Fernando",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "36:00",
      entrada: "09:00",
      salida: "18:00",
      tardanza: "1:00",
      horasAusente: "6:00"
    },
    {
      id: "025",
      nombre: "Mónica Delgado",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "44:30",
      entrada: "07:40",
      salida: "16:40",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "026",
      nombre: "Gabriel Rojas",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "41:20",
      entrada: "08:20",
      salida: "17:20",
      tardanza: "0:20",
      horasAusente: "1:40"
    },
    {
      id: "027",
      nombre: "Diana Mendoza",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "43:00",
      entrada: "07:55",
      salida: "16:55",
      tardanza: "0:00",
      horasAusente: "0:30"
    },
    {
      id: "028",
      nombre: "Hugo Paredes",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "40:15",
      entrada: "08:15",
      salida: "17:15",
      tardanza: "0:15",
      horasAusente: "2:15"
    },
    {
      id: "029",
      nombre: "Elena Salazar",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "45:30",
      entrada: "07:20",
      salida: "16:20",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "030",
      nombre: "José Luis Ríos",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "37:30",
      entrada: "08:30",
      salida: "17:30",
      tardanza: "0:30",
      horasAusente: "4:30"
    },
    {
      id: "031",
      nombre: "María Fernanda",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "42:00",
      entrada: "08:00",
      salida: "17:00",
      tardanza: "0:00",
      horasAusente: "1:00"
    },
    {
      id: "032",
      nombre: "Carlos Enrique",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "44:45",
      entrada: "07:35",
      salida: "16:35",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "033",
      nombre: "Ana Sofía",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "39:00",
      entrada: "09:00",
      salida: "18:00",
      tardanza: "1:00",
      horasAusente: "5:00"
    },
    {
      id: "034",
      nombre: "Roberto Carlos",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "43:30",
      entrada: "07:45",
      salida: "16:45",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "035",
      nombre: "Patricia Elena",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "38:15",
      entrada: "08:45",
      salida: "17:45",
      tardanza: "0:45",
      horasAusente: "3:45"
    },
    {
      id: "036",
      nombre: "Miguel Ángel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "46:00",
      entrada: "07:00",
      salida: "16:00",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "037",
      nombre: "Sofía Isabel",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "41:40",
      entrada: "08:10",
      salida: "17:10",
      tardanza: "0:10",
      horasAusente: "1:20"
    },
    {
      id: "038",
      nombre: "Luis Alberto",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "42:15",
      entrada: "07:50",
      salida: "16:50",
      tardanza: "0:00",
      horasAusente: "0:15"
    },
    {
      id: "039",
      nombre: "Cecilia María",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "40:30",
      entrada: "08:30",
      salida: "17:30",
      tardanza: "0:30",
      horasAusente: "2:00"
    },
    {
      id: "040",
      nombre: "Fernando José",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "44:15",
      entrada: "07:40",
      salida: "16:40",
      tardanza: "0:00",
      horasAusente: "0:15"
    },
    {
      id: "041",
      nombre: "Gabriel Antonio",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "39:30",
      entrada: "09:15",
      salida: "18:15",
      tardanza: "1:15",
      horasAusente: "4:30"
    },
    {
      id: "042",
      nombre: "Diana Patricia",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "43:45",
      entrada: "07:35",
      salida: "16:35",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "043",
      nombre: "Hugo Rafael",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "41:10",
      entrada: "08:05",
      salida: "17:05",
      tardanza: "0:05",
      horasAusente: "1:50"
    },
    {
      id: "044",
      nombre: "Elena Carmen",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "45:15",
      entrada: "07:25",
      salida: "16:25",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "045",
      nombre: "José Luis",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "37:45",
      entrada: "08:45",
      salida: "17:45",
      tardanza: "0:45",
      horasAusente: "4:15"
    },
    {
      id: "046",
      nombre: "María Isabel",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "42:45",
      entrada: "07:55",
      salida: "16:55",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "047",
      nombre: "Carlos Andrés",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "40:45",
      entrada: "08:25",
      salida: "17:25",
      tardanza: "0:25",
      horasAusente: "1:45"
    },
    {
      id: "048",
      nombre: "Ana Cecilia",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "44:30",
      entrada: "07:30",
      salida: "16:30",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "049",
      nombre: "Roberto Miguel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "38:00",
      entrada: "09:00",
      salida: "18:00",
      tardanza: "1:00",
      horasAusente: "6:00"
    },
    {
      id: "050",
      nombre: "Patricia Sofía",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "43:15",
      entrada: "07:45",
      salida: "16:45",
      tardanza: "0:00",
      horasAusente: "0:15"
    },
    {
      id: "051",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "41:35",
      entrada: "08:12",
      salida: "17:12",
      tardanza: "0:12",
      horasAusente: "1:24"
    },
    {
      id: "052",
      nombre: "Sofía Elena",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "45:00",
      entrada: "07:30",
      salida: "16:30",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "053",
      nombre: "Luis Fernando",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "39:20",
      entrada: "08:40",
      salida: "17:40",
      tardanza: "0:40",
      horasAusente: "3:40"
    },
    {
      id: "054",
      nombre: "Cecilia María",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "42:50",
      entrada: "07:48",
      salida: "16:48",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "055",
      nombre: "Fernando José",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "40:10",
      entrada: "08:18",
      salida: "17:18",
      tardanza: "0:18",
      horasAusente: "2:20"
    },
    {
      id: "056",
      nombre: "Gabriel Luis",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "44:25",
      entrada: "07:38",
      salida: "16:38",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "057",
      nombre: "Diana Carmen",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "37:50",
      entrada: "08:50",
      salida: "17:50",
      tardanza: "0:50",
      horasAusente: "4:10"
    },
    {
      id: "058",
      nombre: "Hugo Roberto",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "43:40",
      entrada: "07:42",
      salida: "16:42",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "059",
      nombre: "Elena Patricia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "41:25",
      entrada: "08:08",
      salida: "17:08",
      tardanza: "0:08",
      horasAusente: "1:32"
    },
    {
      id: "060",
      nombre: "José Miguel",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "45:20",
      entrada: "07:22",
      salida: "16:22",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "061",
      nombre: "María José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "39:15",
      entrada: "08:35",
      salida: "17:35",
      tardanza: "0:35",
      horasAusente: "3:45"
    },
    {
      id: "062",
      nombre: "Carlos Gabriel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "42:35",
      entrada: "07:52",
      salida: "16:52",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "063",
      nombre: "Ana Luisa",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "40:55",
      entrada: "08:22",
      salida: "17:22",
      tardanza: "0:22",
      horasAusente: "1:38"
    },
    {
      id: "064",
      nombre: "Roberto Andrés",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "44:10",
      entrada: "07:40",
      salida: "16:40",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "065",
      nombre: "Patricia Isabel",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "38:25",
      entrada: "08:42",
      salida: "17:42",
      tardanza: "0:42",
      horasAusente: "3:35"
    },
    {
      id: "066",
      nombre: "Miguel Fernando",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "43:05",
      entrada: "07:48",
      salida: "16:48",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "067",
      nombre: "Sofía Carmen",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "41:45",
      entrada: "08:15",
      salida: "17:15",
      tardanza: "0:15",
      horasAusente: "1:15"
    },
    {
      id: "068",
      nombre: "Luis Eduardo",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "45:35",
      entrada: "07:18",
      salida: "16:18",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "069",
      nombre: "Cecilia Patricia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "39:40",
      entrada: "08:38",
      salida: "17:38",
      tardanza: "0:38",
      horasAusente: "3:20"
    },
    {
      id: "070",
      nombre: "Fernando Hugo",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "42:20",
      entrada: "07:55",
      salida: "16:55",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "071",
      nombre: "Gabriel Elena",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "40:40",
      entrada: "08:28",
      salida: "17:28",
      tardanza: "0:28",
      horasAusente: "1:52"
    },
    {
      id: "072",
      nombre: "Diana María",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "44:40",
      entrada: "07:32",
      salida: "16:32",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "073",
      nombre: "Hugo José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "38:10",
      entrada: "08:48",
      salida: "17:48",
      tardanza: "0:48",
      horasAusente: "4:50"
    },
    {
      id: "074",
      nombre: "Elena Carlos",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "43:30",
      entrada: "07:45",
      salida: "16:45",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "075",
      nombre: "José Roberto",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "41:15",
      entrada: "08:05",
      salida: "17:05",
      tardanza: "0:05",
      horasAusente: "1:42"
    },
    {
      id: "076",
      nombre: "María Patricia",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "45:10",
      entrada: "07:25",
      salida: "16:25",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "077",
      nombre: "Carlos Miguel",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "39:55",
      entrada: "08:32",
      salida: "17:32",
      tardanza: "0:32",
      horasAusente: "3:05"
    },
    {
      id: "078",
      nombre: "Roberto Luis",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "42:40",
      entrada: "07:50",
      salida: "16:50",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "079",
      nombre: "Patricia Cecilia",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "40:25",
      entrada: "08:25",
      salida: "17:25",
      tardanza: "0:25",
      horasAusente: "2:05"
    },
    {
      id: "080",
      nombre: "Miguel Fernando",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "44:05",
      entrada: "07:38",
      salida: "16:38",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "081",
      nombre: "Sofía Gabriela",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "38:30",
      entrada: "08:45",
      salida: "17:45",
      tardanza: "0:45",
      horasAusente: "4:30"
    },
    {
      id: "082",
      nombre: "Luis Diana",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "43:25",
      entrada: "07:43",
      salida: "16:43",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "083",
      nombre: "Cecilia Hugo",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "41:50",
      entrada: "08:18",
      salida: "17:18",
      tardanza: "0:18",
      horasAusente: "1:12"
    },
    {
      id: "084",
      nombre: "Fernando Elena",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "45:25",
      entrada: "07:20",
      salida: "16:20",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "085",
      nombre: "Gabriel José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "39:35",
      entrada: "08:28",
      salida: "17:28",
      tardanza: "0:28",
      horasAusente: "3:25"
    },
    {
      id: "086",
      nombre: "Diana María",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "42:15",
      entrada: "07:52",
      salida: "16:52",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "087",
      nombre: "Hugo Carlos",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "40:50",
      entrada: "08:22",
      salida: "17:22",
      tardanza: "0:22",
      horasAusente: "1:58"
    },
    {
      id: "088",
      nombre: "Elena Roberto",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "44:35",
      entrada: "07:35",
      salida: "16:35",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "089",
      nombre: "José Patricia",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      total: "38:45",
      entrada: "08:40",
      salida: "17:40",
      tardanza: "0:40",
      horasAusente: "4:15"
    },
    {
      id: "090",
      nombre: "María Miguel",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      total: "43:10",
      entrada: "07:47",
      salida: "16:47",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "091",
      nombre: "Carlos Sofía",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      total: "41:30",
      entrada: "08:12",
      salida: "17:12",
      tardanza: "0:12",
      horasAusente: "1:18"
    },
    {
      id: "092",
      nombre: "Roberto Cecilia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      total: "45:40",
      entrada: "07:15",
      salida: "16:15",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "093",
      nombre: "Patricia Fernando",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      total: "39:20",
      entrada: "08:38",
      salida: "17:38",
      tardanza: "0:38",
      horasAusente: "3:40"
    },
    {
      id: "094",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      total: "42:55",
      entrada: "07:48",
      salida: "16:48",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "095",
      nombre: "Sofía Diana",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      total: "40:35",
      entrada: "08:26",
      salida: "17:26",
      tardanza: "0:26",
      horasAusente: "1:52"
    },
    {
      id: "096",
      nombre: "Luis Hugo",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      total: "44:20",
      entrada: "07:33",
      salida: "16:33",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "097",
      nombre: "Cecilia Elena",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      total: "38:55",
      entrada: "08:43",
      salida: "17:43",
      tardanza: "0:43",
      horasAusente: "4:05"
    },
    {
      id: "098",
      nombre: "Fernando José",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      total: "43:00",
      entrada: "07:45",
      salida: "16:45",
      tardanza: "0:00",
      horasAusente: "0:00"
    },
    {
      id: "099",
      nombre: "Gabriel Carlos",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      total: "41:20",
      entrada: "08:08",
      salida: "17:08",
      tardanza: "0:08",
      horasAusente: "1:28"
    },
    {
      id: "100",
      nombre: "Diana Roberto",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      total: "45:15",
      entrada: "07:23",
      salida: "16:23",
      tardanza: "0:00",
      horasAusente: "0:00"
    }
  ];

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

  // Transformar datos de API al formato de la tabla
  const transformedData = useMemo(() => {
    return filteredData.map((item: any) => {
      // Si ya tiene el formato plano (datos estáticos), devolverlo como está
      if (item.nombre && !item.employee) {
        return item;
      }
      // Transformar formato API (con employee) a formato tabla
      const hoursToString = (hours: number) => {
        const h = Math.floor(hours);
        const m = Math.round((hours - h) * 60);
        return `${h}:${m.toString().padStart(2, '0')}`;
      };
      
      const emp = item.employee || {};
      return {
        id: emp.id || item.id || 'N/A',
        nombre: emp.name || item.nombre || 'Sin nombre',
        organizacion: emp.organization || `Gerencia > ${emp.gerencia || ''} > ${emp.department || ''}`,
        direccion: emp.direccion || item.direccion || '',
        total: hoursToString(item.totalHoras || 0),
        entrada: item.entrada || '00:00',
        salida: item.salida || '00:00',
        tardanza: hoursToString(item.tardanza || 0),
        horasAusente: hoursToString(item.horasAusente || 0)
      };
    });
  }, [filteredData]);

  // Calcular paginación con datos transformados
  const totalPages = Math.ceil(transformedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = transformedData.slice(startIndex, startIndex + pageSize);

  // Aplicar filtros manualmente (carga datos)
  const handleFiltersChange = useCallback((newFilters: any) => {
    applyFilters(newFilters);
    setCurrentPage(1);
  }, [applyFilters]);

  // Verificar si hay filtros aplicados
  const hasAppliedFilters = useMemo(() => {
    return Object.values(dynamicFilters).some(value => 
      value !== undefined && value !== '' && value !== null
    );
  }, [dynamicFilters]);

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
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Filtros Manuales */}
    <HorasTrabajadasFilters 
      onFilterChange={handleFiltersChange}
    />

    {/* Gráficas - Solo mostrar si hay filtros aplicados */}
    {hasAppliedFilters && <HorasTrabajadasCharts datos={transformedData} />}

    {/* Tabla de Horas Trabajadas - Solo mostrar si hay filtros aplicados */}
    {hasAppliedFilters ? (
      <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80 flex justify-between items-center">
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span className="text-lg">⏱</span>
            HORAS TRABAJADAS
          </h3>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
              {transformedData.length} registros
            </span>
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              dynamicLoading ? 'bg-yellow-400' : 
              dynamicError ? 'bg-red-400' : 
              transformedData.length > 0 ? 'bg-green-400' : 'bg-gray-400'
            }`}></div>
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
        <HorasTrabajadasTable data={paginatedData as any} loading={dynamicLoading} onRowClick={handleRowClick} />
        <UniversalPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={transformedData.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={() => {}}
          loading={dynamicLoading}
          showPageSizeSelector={true}
        />
      </div>
    ) : (
      <div className="relative bg-gradient-to-br from-white dark:from-slate-800/40 to-slate-900/40 border border-gray-200 dark:border-slate-700/50 rounded-2xl p-12 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-teal-500/5 to-cyan-500/5"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-teal-500/10 to-transparent rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative flex flex-col items-center justify-center text-center space-y-6">
          {/* Icon */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-slate-700/50 shadow-xl">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          
          {/* Text content */}
          <div className="space-y-3 max-w-md">
            <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-200">
              Aplica filtros para ver las horas trabajadas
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
      recordType="horasTrabajadas"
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
              Estadísticas de Caché - Horas Trabajadas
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

      {/* System status */}
      <div className="flex justify-center">
        <div className="group relative inline-flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-gray-200 dark:border-slate-700/50 rounded-full backdrop-blur-sm transition-all duration-300 hover:border-gray-200 dark:border-slate-700/50 hover:shadow-lg">
          <div className="w-2 h-2 rounded-full animate-pulse transition-colors duration-300 group-hover:scale-125">
            <span className={`inline-block w-full h-full rounded-full ${
              dynamicLoading ? 'bg-yellow-400' : 
              dynamicError ? 'bg-red-400' : 
              filteredData.length > 0 ? 'bg-green-400' : 'bg-gray-400'
            }`}></span>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono font-medium transition-colors duration-300 group-hover:text-slate-400">
            {dynamicLoading ? '⏳ Cargando...' : 
             dynamicError ? '❌ Error' : 
             filteredData.length > 0 ? '✅ Listo' : 
             '⭕ Esperando filtros'}
          </span>
        </div>
      </div>
    </div>
  </div>
  );
};

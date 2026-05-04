"use client";

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { LlegadasTardiasFilters } from './LlegadasTardiasFilters';
import { LlegadasTardiasCharts } from './LlegadasTardiasCharts';
import { LlegadasTardiasTable } from '../LlegadasTardiasTable';
import { UniversalPagination } from '../UniversalPagination';
import { RecordDetailModal } from '../RecordDetailModal';
import { useLlegadasTardiasFilters, useGlobalCacheStats } from '@/hooks/useDynamicFilters';
import { tarjetaTiempoData } from '@/data/tarjetaTiempoData';
import { useDashboard } from '@/contexts/DashboardContext';
import { exportLlegadasTardiasToPDF, exportLlegadasTardiasToExcel } from '@/utils/exportUtils';
import { FileText, FileSpreadsheet } from 'lucide-react';

interface FiltersType {
  gerencia?: string;
  departamento?: string;
  fecha?: string;
  busqueda?: string;
}

export const LlegadasTardiasTab: React.FC = () => {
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
  } = useLlegadasTardiasFilters({
    debounceMs: 0,
    autoLoad: false,
    cacheEnabled: true
  });

  // Acceder al contexto del dashboard
  const { setLlegadasTardiasFilters, setLlegadasTardiasFilteredData, setLlegadasTardiasBaseData } = useDashboard();

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Sincronizar datos base con el contexto para PDF general
  useEffect(() => {
    setLlegadasTardiasBaseData(datosTardias);
  }, [setLlegadasTardiasBaseData]);

  // Estadísticas globales de caché
  const { getStats, getTotalMemoryUsage } = useGlobalCacheStats();

  const handleFilterChange = (newFilters: any) => {
    setDynamicFilters(newFilters);
    // Sincronizar filtros con el contexto global
    setLlegadasTardiasFilters(newFilters);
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
    const filename = `llegadas-tardias-hikwatch-${timestamp}.pdf`;
    
    try {
      setIsExporting(true);
      await exportLlegadasTardiasToPDF(transformedData, dynamicFilters, filename);
      console.log('PDF de llegadas tardías exportado exitosamente');
    } catch (error) {
      console.error('Error exportando PDF de llegadas tardías:', error);
      alert('Error al exportar PDF. Intente nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExcelExport = () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `llegadas-tardias-hikwatch-${timestamp}.xlsx`;
    
    try {
      setIsExportingExcel(true);
      exportLlegadasTardiasToExcel(transformedData, dynamicFilters, filename);
      console.log('Excel de llegadas tardías exportado exitosamente');
    } catch (error) {
      console.error('Error exportando Excel de llegadas tardías:', error);
      alert('Error al exportar Excel. Intente nuevamente.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Datos estáticos de ejemplo extendidos
  const datosTardias = [
    {
      id: "002",
      nombre: "María García",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:15",
      salidaReal: "17:30",
      horaNormal: "08:00",
      tardanza: "00:15"
    },
    {
      id: "005",
      nombre: "Luis Sánchez",
      organizacion: "Gerencia > Operaciones > Mantenimiento",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:20",
      salidaReal: "17:20",
      horaNormal: "08:00",
      tardanza: "00:20"
    },
    {
      id: "008",
      nombre: "Patricia Díaz",
      organizacion: "Gerencia > TI > Soporte Técnico",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:45",
      salidaReal: "17:45",
      horaNormal: "08:00",
      tardanza: "00:45"
    },
    {
      id: "012",
      nombre: "Roberto Morales",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:10",
      salidaReal: "17:10",
      horaNormal: "08:00",
      tardanza: "00:10"
    },
    {
      id: "013",
      nombre: "Andrés Gómez",
      organizacion: "Gerencia > TI > Desarrollo > Backend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:30",
      salidaReal: "17:30",
      horaNormal: "08:00",
      tardanza: "00:30"
    },
    {
      id: "016",
      nombre: "Mónica Silva",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:55",
      salidaReal: "17:55",
      horaNormal: "08:00",
      tardanza: "00:55"
    },
    {
      id: "019",
      nombre: "Fernando Castro",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "09:15",
      salidaReal: "18:15",
      horaNormal: "08:00",
      tardanza: "01:15"
    },

    // Extensión de datos - 43+ registros adicionales
    {
      id: "020",
      nombre: "Javier Morales",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:35",
      salidaReal: "17:35",
      horaNormal: "08:00",
      tardanza: "00:35"
    },
    {
      id: "021",
      nombre: "Isabel Torres",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "09:05",
      salidaReal: "18:05",
      horaNormal: "08:00",
      tardanza: "01:05"
    },
    {
      id: "022",
      nombre: "Ricardo Méndez",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:12",
      salidaReal: "17:12",
      horaNormal: "08:00",
      tardanza: "00:12"
    },
    {
      id: "023",
      nombre: "Cecilia Vargas",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "10:30",
      salidaReal: "19:30",
      horaNormal: "08:00",
      tardanza: "02:30"
    },
    {
      id: "024",
      nombre: "Alberto Jiménez",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:28",
      salidaReal: "17:28",
      horaNormal: "08:00",
      tardanza: "00:28"
    },
    {
      id: "025",
      nombre: "Laura Castillo",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "09:45",
      salidaReal: "18:45",
      horaNormal: "08:00",
      tardanza: "01:45"
    },
    {
      id: "026",
      nombre: "Fernando Ortiz",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:08",
      salidaReal: "17:08",
      horaNormal: "08:00",
      tardanza: "00:08"
    },
    {
      id: "027",
      nombre: "Patricia Aguilar",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:42",
      salidaReal: "17:42",
      horaNormal: "08:00",
      tardanza: "00:42"
    },
    {
      id: "028",
      nombre: "Luis Fernando",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "11:20",
      salidaReal: "20:20",
      horaNormal: "08:00",
      tardanza: "03:20"
    },
    {
      id: "029",
      nombre: "Mónica Delgado",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:18",
      salidaReal: "17:18",
      horaNormal: "08:00",
      tardanza: "00:18"
    },
    {
      id: "030",
      nombre: "Gabriel Rojas",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "09:30",
      salidaReal: "18:30",
      horaNormal: "08:00",
      tardanza: "01:30"
    },
    {
      id: "031",
      nombre: "Diana Mendoza",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:25",
      salidaReal: "17:25",
      horaNormal: "08:00",
      tardanza: "00:25"
    },
    {
      id: "032",
      nombre: "Hugo Paredes",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:33",
      salidaReal: "17:33",
      horaNormal: "08:00",
      tardanza: "00:33"
    },
    {
      id: "033",
      nombre: "Elena Salazar",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "09:10",
      salidaReal: "18:10",
      horaNormal: "08:00",
      tardanza: "01:10"
    },
    {
      id: "034",
      nombre: "José Luis Ríos",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:07",
      salidaReal: "17:07",
      horaNormal: "08:00",
      tardanza: "00:07"
    },
    {
      id: "035",
      nombre: "María Fernanda",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "10:15",
      salidaReal: "19:15",
      horaNormal: "08:00",
      tardanza: "02:15"
    },
    {
      id: "036",
      nombre: "Carlos Enrique",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:22",
      salidaReal: "17:22",
      horaNormal: "08:00",
      tardanza: "00:22"
    },
    {
      id: "037",
      nombre: "Ana Sofía",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:16",
      salidaReal: "17:16",
      horaNormal: "08:00",
      tardanza: "00:16"
    },
    {
      id: "038",
      nombre: "Roberto Carlos",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "09:25",
      salidaReal: "18:25",
      horaNormal: "08:00",
      tardanza: "01:25"
    },
    {
      id: "039",
      nombre: "Patricia Elena",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:40",
      salidaReal: "17:40",
      horaNormal: "08:00",
      tardanza: "00:40"
    },
    {
      id: "040",
      nombre: "Miguel Ángel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:13",
      salidaReal: "17:13",
      horaNormal: "08:00",
      tardanza: "00:13"
    },
    {
      id: "041",
      nombre: "Sofía Isabel",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "09:50",
      salidaReal: "18:50",
      horaNormal: "08:00",
      tardanza: "01:50"
    },
    {
      id: "042",
      nombre: "Luis Alberto",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:31",
      salidaReal: "17:31",
      horaNormal: "08:00",
      tardanza: "00:31"
    },
    {
      id: "043",
      nombre: "Cecilia María",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:27",
      salidaReal: "17:27",
      horaNormal: "08:00",
      tardanza: "00:27"
    },
    {
      id: "044",
      nombre: "Fernando José",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:09",
      salidaReal: "17:09",
      horaNormal: "08:00",
      tardanza: "00:09"
    },
    {
      id: "045",
      nombre: "Gabriel Antonio",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "09:18",
      salidaReal: "18:18",
      horaNormal: "08:00",
      tardanza: "01:18"
    },
    {
      id: "046",
      nombre: "Diana Patricia",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "10:45",
      salidaReal: "19:45",
      horaNormal: "08:00",
      tardanza: "02:45"
    },
    {
      id: "047",
      nombre: "Hugo Rafael",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:36",
      salidaReal: "17:36",
      horaNormal: "08:00",
      tardanza: "00:36"
    },
    {
      id: "048",
      nombre: "Elena Carmen",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:24",
      salidaReal: "17:24",
      horaNormal: "08:00",
      tardanza: "00:24"
    },
    {
      id: "049",
      nombre: "José Luis",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:19",
      salidaReal: "17:19",
      horaNormal: "08:00",
      tardanza: "00:19"
    },
    {
      id: "050",
      nombre: "María Isabel",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "09:35",
      salidaReal: "18:35",
      horaNormal: "08:00",
      tardanza: "01:35"
    },
    {
      id: "051",
      nombre: "Carlos Andrés",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:44",
      salidaReal: "17:44",
      horaNormal: "08:00",
      tardanza: "00:44"
    },
    {
      id: "052",
      nombre: "Ana Cecilia",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "09:02",
      salidaReal: "18:02",
      horaNormal: "08:00",
      tardanza: "01:02"
    },
    {
      id: "053",
      nombre: "Roberto Miguel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:17",
      salidaReal: "17:17",
      horaNormal: "08:00",
      tardanza: "00:17"
    },
    {
      id: "054",
      nombre: "Patricia Sofía",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:11",
      salidaReal: "17:11",
      horaNormal: "08:00",
      tardanza: "00:11"
    },
    {
      id: "055",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "09:40",
      salidaReal: "18:40",
      horaNormal: "08:00",
      tardanza: "01:40"
    },
    {
      id: "056",
      nombre: "Sofía Elena",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:38",
      salidaReal: "17:38",
      horaNormal: "08:00",
      tardanza: "00:38"
    },
    {
      id: "057",
      nombre: "Luis Fernando",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "10:20",
      salidaReal: "19:20",
      horaNormal: "08:00",
      tardanza: "02:20"
    },
    {
      id: "058",
      nombre: "Cecilia María",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:29",
      salidaReal: "17:29",
      horaNormal: "08:00",
      tardanza: "00:29"
    },
    {
      id: "059",
      nombre: "Fernando José",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "09:12",
      salidaReal: "18:12",
      horaNormal: "08:00",
      tardanza: "01:12"
    },
    {
      id: "060",
      nombre: "Gabriel Luis",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:21",
      salidaReal: "17:21",
      horaNormal: "08:00",
      tardanza: "00:21"
    },
    {
      id: "061",
      nombre: "Diana Carmen",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:34",
      salidaReal: "17:34",
      horaNormal: "08:00",
      tardanza: "00:34"
    },
    {
      id: "062",
      nombre: "Hugo Roberto",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:26",
      salidaReal: "17:26",
      horaNormal: "08:00",
      tardanza: "00:26"
    },
    {
      id: "063",
      nombre: "Elena Patricia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "09:28",
      salidaReal: "18:28",
      horaNormal: "08:00",
      tardanza: "01:28"
    },
    {
      id: "064",
      nombre: "José Miguel",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:14",
      salidaReal: "17:14",
      horaNormal: "08:00",
      tardanza: "00:14"
    },
    {
      id: "065",
      nombre: "María José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "09:08",
      salidaReal: "18:08",
      horaNormal: "08:00",
      tardanza: "01:08"
    },
    {
      id: "066",
      nombre: "Carlos Gabriel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      turno: "Administrativo",
      entradaReal: "08:32",
      salidaReal: "17:32",
      horaNormal: "08:00",
      tardanza: "00:32"
    },
    {
      id: "067",
      nombre: "Ana Luisa",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "10:35",
      salidaReal: "19:35",
      horaNormal: "08:00",
      tardanza: "02:35"
    },
    {
      id: "068",
      nombre: "Roberto Andrés",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      turno: "Matutino",
      entradaReal: "08:37",
      salidaReal: "17:37",
      horaNormal: "08:00",
      tardanza: "00:37"
    },
    {
      id: "069",
      nombre: "Patricia Isabel",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      turno: "Administrativo",
      entradaReal: "08:41",
      salidaReal: "17:41",
      horaNormal: "08:00",
      tardanza: "00:41"
    },
    {
      id: "070",
      nombre: "Miguel Fernando",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      turno: "Matutino",
      entradaReal: "08:23",
      salidaReal: "17:23",
      horaNormal: "08:00",
      tardanza: "00:23"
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
      const emp = item.employee || {};
      return {
        id: emp.id || item.id || 'N/A',
        nombre: emp.name || item.nombre || 'Sin nombre',
        organizacion: emp.organization || `Gerencia > ${emp.gerencia || ''} > ${emp.department || ''}`,
        direccion: emp.direccion || item.direccion || '',
        turno: item.turno || 'Administrativo',
        fecha: item.fecha || 'N/A',
        entradaReal: item.entradaReal || item.entrada || '00:00',
        salidaReal: item.salidaReal || item.salida || '00:00',
        horaNormal: item.horaNormal || '08:00',
        tardanza: item.tardanza || '00:00'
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
    <LlegadasTardiasFilters 
      onFilterChange={handleFiltersChange}
    />

    {/* Gráficas - Solo mostrar si hay filtros aplicados */}
    {hasAppliedFilters && <LlegadasTardiasCharts datos={transformedData} />}

    {/* Tabla de Llegadas Tardías - Solo mostrar si hay filtros aplicados */}
    {hasAppliedFilters ? (
      <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80 flex justify-between items-center">
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span className="text-lg">⏰</span>
            INFORME DE LLEGADA TARDÍA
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
        <LlegadasTardiasTable data={paginatedData as any} loading={dynamicLoading} onRowClick={handleRowClick} />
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
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-orange-500/5 to-red-500/5"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-orange-500/10 to-transparent rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative flex flex-col items-center justify-center text-center space-y-6">
          {/* Icon */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-slate-700/50 shadow-xl">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          
          {/* Text content */}
          <div className="space-y-3 max-w-md">
            <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-200">
              Aplica filtros para ver las llegadas tardías
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Selecciona una persona, <span className="text-indigo-400 font-medium">dirección</span>, <span className="text-blue-500 dark:text-blue-200 font-medium">gerencia</span>, <span className="text-purple-500 dark:text-purple-200 font-medium">departamento</span>, <span className="text-rose-400 font-medium">severidad</span> y/o rango de <span className="text-pink-400 font-medium">fecha</span> y presiona "Aplicar Filtros" para visualizar la información.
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
      recordType="llegadasTardias"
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
              Estadísticas de Caché - Llegadas Tardías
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

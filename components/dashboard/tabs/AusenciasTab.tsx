"use client";

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AusenciasFilters } from './AusenciasFilters';
import { AusenciasCharts } from './AusenciasCharts';
import { UniversalPagination } from '../UniversalPagination';
import { RecordDetailModal } from '../RecordDetailModal';
import { useAusenciasFilters, useGlobalCacheStats } from '@/hooks/useDynamicFilters';
import { tarjetaTiempoData } from '@/data/tarjetaTiempoData';
import { getDireccionLabel } from '@/constants/organizacion';
import { useDashboard } from '@/contexts/DashboardContext';
import { exportAusenciasToPDF, exportAusenciasToExcel } from '@/utils/exportUtils';
import { FileText, FileSpreadsheet } from 'lucide-react';

interface FiltersType {
  gerencia?: string;
  departamento?: string;
  fecha?: string;
  busqueda?: string;
  estado?: string;
}

export const AusenciasTab: React.FC = () => {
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
  } = useAusenciasFilters({
    debounceMs: 0,
    autoLoad: false,
    cacheEnabled: true
  });

  // Acceder al contexto del dashboard
  const { setAusenciasFilters, setAusenciasFilteredData, setAusenciasBaseData } = useDashboard();

  type SortField = 'nombre' | 'id' | 'direccion' | 'organizacion' | 'fecha' | 'motivo';
  type SortDirection = 'asc' | 'desc';

  const [sortField, setSortField] = useState<SortField>('fecha');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Sincronizar datos base con el contexto para PDF general
  useEffect(() => {
    setAusenciasBaseData(datosAusencias);
  }, [setAusenciasBaseData]);

  // Estadísticas globales de caché
  const { getStats, getTotalMemoryUsage } = useGlobalCacheStats();

  const handleFilterChange = (newFilters: any) => {
    setDynamicFilters(newFilters);
    // Sincronizar filtros con el contexto global
    setAusenciasFilters(newFilters);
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
    const filename = `ausencias-hikwatch-${timestamp}.pdf`;
    
    try {
      setIsExporting(true);
      await exportAusenciasToPDF(transformedData, dynamicFilters, filename);
      console.log('PDF de ausencias exportado exitosamente');
    } catch (error) {
      console.error('Error exportando PDF de ausencias:', error);
      alert('Error al exportar PDF. Intente nuevamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExcelExport = () => {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `ausencias-hikwatch-${timestamp}.xlsx`;
    
    try {
      setIsExportingExcel(true);
      exportAusenciasToExcel(transformedData, dynamicFilters, filename);
      console.log('Excel de ausencias exportado exitosamente');
    } catch (error) {
      console.error('Error exportando Excel de ausencias:', error);
      alert('Error al exportar Excel. Intente nuevamente.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Datos estáticos de ejemplo extendidos
  const datosAusencias = [
    {
      id: "003",
      nombre: "Carlos Rodríguez",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "007",
      nombre: "Laura Fernández",
      organizacion: "Gerencia > TI > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "011",
      nombre: "Miguel Ángel López",
      organizacion: "Gerencia > Operaciones > Mantenimiento",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "015",
      nombre: "Carmen Torres",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "018",
      nombre: "Diego Herrera",
      organizacion: "Gerencia > TI > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "020",
      nombre: "Patricia Gómez",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "021",
      nombre: "Roberto Silva",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "022",
      nombre: "Ana Martínez",
      organizacion: "Gerencia > TI > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "023",
      nombre: "Luis Sánchez",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "024",
      nombre: "María Díaz",
      organizacion: "Gerencia > TI > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "025",
      nombre: "Fernando Castro",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "026",
      nombre: "Sofía Ramírez",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "027",
      nombre: "Andrés Gómez",
      organizacion: "Gerencia > TI > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "028",
      nombre: "Mónica Silva",
      organizacion: "Gerencia > Operaciones > Mantenimiento",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "029",
      nombre: "Diego Herrera",
      organizacion: "Gerencia > TI > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "030",
      nombre: "Carmen Torres",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },

    // Extensión de datos - 85+ registros adicionales
    {
      id: "031",
      nombre: "Javier Morales",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "032",
      nombre: "Isabel Torres",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "033",
      nombre: "Ricardo Méndez",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "034",
      nombre: "Cecilia Vargas",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "035",
      nombre: "Alberto Jiménez",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "036",
      nombre: "Laura Castillo",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "037",
      nombre: "Fernando Ortiz",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "038",
      nombre: "Patricia Aguilar",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "039",
      nombre: "Luis Fernando",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "040",
      nombre: "Mónica Delgado",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "041",
      nombre: "Gabriel Rojas",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "042",
      nombre: "Diana Mendoza",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "043",
      nombre: "Hugo Paredes",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "044",
      nombre: "Elena Salazar",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "045",
      nombre: "José Luis Ríos",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "046",
      nombre: "María Fernanda",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "047",
      nombre: "Carlos Enrique",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "048",
      nombre: "Ana Sofía",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "049",
      nombre: "Roberto Carlos",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "050",
      nombre: "Patricia Elena",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "051",
      nombre: "Miguel Ángel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "052",
      nombre: "Sofía Isabel",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "053",
      nombre: "Luis Alberto",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "054",
      nombre: "Cecilia María",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "055",
      nombre: "Fernando José",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "056",
      nombre: "Gabriel Antonio",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "057",
      nombre: "Diana Patricia",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "058",
      nombre: "Hugo Rafael",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "059",
      nombre: "Elena Carmen",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "060",
      nombre: "José Luis",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "061",
      nombre: "María Isabel",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "062",
      nombre: "Carlos Andrés",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "063",
      nombre: "Ana Cecilia",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "064",
      nombre: "Roberto Miguel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "065",
      nombre: "Patricia Sofía",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "066",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "067",
      nombre: "Sofía Elena",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "068",
      nombre: "Luis Fernando",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "069",
      nombre: "Cecilia María",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "070",
      nombre: "Fernando José",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "071",
      nombre: "Gabriel Luis",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "072",
      nombre: "Diana Carmen",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "073",
      nombre: "Hugo Roberto",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "074",
      nombre: "Elena Patricia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "075",
      nombre: "José Miguel",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "076",
      nombre: "María José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "077",
      nombre: "Carlos Gabriel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "078",
      nombre: "Ana Luisa",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "079",
      nombre: "Roberto Andrés",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "080",
      nombre: "Patricia Isabel",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "081",
      nombre: "Miguel Fernando",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "082",
      nombre: "Sofía Carmen",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "083",
      nombre: "Luis Eduardo",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "084",
      nombre: "Cecilia Patricia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "085",
      nombre: "Fernando Hugo",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "086",
      nombre: "Gabriel Elena",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "087",
      nombre: "Diana María",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "088",
      nombre: "Hugo José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "089",
      nombre: "Elena Carlos",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "090",
      nombre: "José Roberto",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "091",
      nombre: "María Patricia",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "092",
      nombre: "Carlos Miguel",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "093",
      nombre: "Roberto Luis",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "094",
      nombre: "Patricia Cecilia",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "095",
      nombre: "Miguel Fernando",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "096",
      nombre: "Sofía Gabriela",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "097",
      nombre: "Luis Diana",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "098",
      nombre: "Cecilia Hugo",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "099",
      nombre: "Fernando Elena",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "100",
      nombre: "Gabriel José",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "101",
      nombre: "Diana María",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "102",
      nombre: "Hugo Carlos",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "103",
      nombre: "Elena Roberto",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "104",
      nombre: "José Patricia",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "105",
      nombre: "María Miguel",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "106",
      nombre: "Carlos Sofía",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "107",
      nombre: "Roberto Cecilia",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "108",
      nombre: "Patricia Fernando",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "109",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "110",
      nombre: "Sofía Diana",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "111",
      nombre: "Luis Hugo",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "112",
      nombre: "Cecilia Elena",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "113",
      nombre: "Fernando José",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "114",
      nombre: "Gabriel Carlos",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "115",
      nombre: "Diana Roberto",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "116",
      nombre: "Hugo Patricia",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "117",
      nombre: "Elena Miguel",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "118",
      nombre: "José Sofía",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "119",
      nombre: "María Luis",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "120",
      nombre: "Carlos Ana",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "121",
      nombre: "Roberto Cecilia",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "122",
      nombre: "Patricia Fernando",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "123",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "124",
      nombre: "Sofía Diana",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "125",
      nombre: "Luis Hugo",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "126",
      nombre: "Cecilia Elena",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "127",
      nombre: "Fernando José",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "128",
      nombre: "Gabriel Carlos",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "129",
      nombre: "Diana Roberto",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "130",
      nombre: "Hugo Patricia",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "131",
      nombre: "Elena Miguel",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "132",
      nombre: "José Sofía",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "133",
      nombre: "María Luis",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "134",
      nombre: "Carlos Ana",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "135",
      nombre: "Roberto Cecilia",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "136",
      nombre: "Patricia Fernando",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "137",
      nombre: "Miguel Gabriel",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "138",
      nombre: "Sofía Diana",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "139",
      nombre: "Luis Hugo",
      organizacion: "Gerencia > Logística > Transporte",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "140",
      nombre: "Cecilia Elena",
      organizacion: "Gerencia > Operaciones > Logística",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "141",
      nombre: "Fernando José",
      organizacion: "Gerencia > RRHH > Capacitación",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "142",
      nombre: "Gabriel Carlos",
      organizacion: "Gerencia > Tecnología > Desarrollo > Frontend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "143",
      nombre: "Diana Roberto",
      organizacion: "Gerencia > Mantenimiento > Servicios Generales",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "144",
      nombre: "Hugo Patricia",
      organizacion: "Gerencia > RRHH > Reclutamiento",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "145",
      nombre: "Elena Miguel",
      organizacion: "Gerencia > Tecnología > Soporte Técnico",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
    },
    {
      id: "146",
      nombre: "José Sofía",
      organizacion: "Gerencia > Logística > Distribución",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Vacaciones",
      justificada: true
    },
    {
      id: "147",
      nombre: "María Luis",
      organizacion: "Gerencia > Operaciones > Producción",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Sin justificar",
      justificada: false
    },
    {
      id: "148",
      nombre: "Carlos Ana",
      organizacion: "Gerencia > RRHH > Administración",
      direccion: "dir_rrhh",
      fecha: "2026-04-19",
      motivo: "Permiso médico",
      justificada: true
    },
    {
      id: "149",
      nombre: "Roberto Cecilia",
      organizacion: "Gerencia > Tecnología > Desarrollo > Backend",
      direccion: "dir_operativa",
      fecha: "2026-04-19",
      motivo: "Capacitación",
      justificada: true
    },
    {
      id: "150",
      nombre: "Patricia Fernando",
      organizacion: "Gerencia > Mantenimiento > Mantenimiento Preventivo",
      direccion: "dir_servicios",
      fecha: "2026-04-19",
      motivo: "Permiso personal",
      justificada: true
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

  // Transformar datos para normalizar formato (API tiene employee anidado, datos estáticos son planos)
  const transformedData = useMemo(() => {
    const data = filteredData.map((item: any) => {
      // Si ya tiene employee anidado (formato API), devolverlo como está
      if (item.employee) {
        return item;
      }
      // Transformar formato plano (datos estáticos) a formato con employee
      return {
        employee: {
          id: item.id || 'N/A',
          name: item.nombre || 'Sin nombre',
          organization: item.organizacion || '',
          gerencia: item.organizacion?.split('>')[1]?.trim() || '',
          department: item.organizacion?.split('>')[2]?.trim() || '',
          direccion: item.direccion || ''
        },
        fecha: item.fecha || '2026-04-19',
        motivo: item.motivo || 'Sin especificar',
        justificada: item.justificada ?? true
      };
    });
    // Sincronizar con el contexto global
    setAusenciasFilteredData(data);
    return data;
  }, [filteredData, setAusenciasFilteredData]);

  const sortedData = useMemo(() => {
    const sorted = [...transformedData].sort((a: any, b: any) => {
      let comparison = 0;

      const valA = (field: SortField, obj: any) => {
        if (field === 'nombre') return obj.employee?.name || '';
        if (field === 'id') return obj.employee?.id || '';
        if (field === 'direccion') return obj.employee?.direccion || '';
        if (field === 'organizacion') return obj.employee?.organization || '';
        if (field === 'fecha') return obj.fecha || '';
        if (field === 'motivo') return obj.motivo || '';
        return '';
      };

      const strA = valA(sortField, a).toString();
      const strB = valA(sortField, b).toString();
      comparison = strA.localeCompare(strB);

      if (sortField === 'fecha' && comparison === 0) {
        const nameA = valA('nombre', a).toString();
        const nameB = valA('nombre', b).toString();
        comparison = nameA.localeCompare(nameB);
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [transformedData, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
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

  // Calcular paginación con datos transformados
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = sortedData.slice(startIndex, startIndex + pageSize);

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
      <AusenciasFilters 
        onFilterChange={handleFiltersChange}
      />

      {/* Gráficas - Solo mostrar si hay filtros aplicados */}
      {hasAppliedFilters && <AusenciasCharts datos={transformedData} />}

      {/* Tabla de Ausencias - Solo mostrar si hay filtros aplicados */}
      {hasAppliedFilters ? (
        <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Header */}
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-600/20 flex items-center justify-center border border-red-500/30">
                <span className="text-lg">❌</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                  Reporte de Ausencias
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Control de faltas y justificaciones
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                {filteredData.length} registros
              </span>
              <div className={`w-2 h-2 rounded-full animate-pulse ${
                dynamicLoading ? 'bg-yellow-400' : 
                dynamicError ? 'bg-red-400' : 
                filteredData.length > 0 ? 'bg-green-400' : 'bg-gray-400'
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
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-200 dark:from-slate-700/40 to-slate-200 dark:to-slate-800/40 sticky top-0 z-10 border-b border-gray-200 dark:border-slate-700/50">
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
                  onClick={() => handleSort('fecha')}
                  className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
                >
                  <div className="flex items-center gap-2">
                    FECHA
                    <span className="text-slate-400">{getSortIcon('fecha')}</span>
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('motivo')}
                  className="px-6 py-3 text-left font-mono text-xs font-bold tracking-wider uppercase text-slate-700 dark:text-white cursor-pointer hover:text-slate-700 dark:text-white transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/30"
                >
                  <div className="flex items-center gap-2">
                    MOTIVO
                    <span className="text-slate-400">{getSortIcon('motivo')}</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((ausencia: any, index: number) => (
                <tr 
                  key={`ausencia-${index}`} 
                  className="border-b border-gray-100 dark:border-slate-800/30 hover:bg-gradient-to-r hover:from-slate-700/10 hover:to-slate-800/10 transition-all duration-200 group cursor-pointer"
                  onClick={() => handleRowClick(ausencia)}
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 dark:from-slate-600 to-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-white group-hover:from-red-600 group-hover:to-red-700 transition-all duration-200">
                        {ausencia.employee?.name?.charAt(0).toUpperCase() || 'A'}
                      </div>
                      <div className="text-sm font-semibold text-slate-600 dark:text-slate-200">
                        {ausencia.employee?.name || 'Empleado'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="inline-flex items-center px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-slate-600/40 rounded-lg">
                      <span className="text-sm font-mono text-slate-700 dark:text-white">
                        {ausencia.employee?.id || `ID-${index}`}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="inline-flex items-center px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                      <span className="text-xs font-medium text-indigo-300">
                        {ausencia.employee?.direccion ? getDireccionLabel(ausencia.employee.direccion) : (ausencia.direccion ? getDireccionLabel(ausencia.direccion) : '—')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="max-w-xs">
                      <div className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-800/30 border border-slate-600/40 rounded-lg">
                        <span className="text-xs text-slate-700 dark:text-white font-medium">{ausencia.employee?.gerencia || ''}</span>
                        <span className="text-slate-400 dark:text-slate-500 text-xs">•</span>
                        <span className="text-xs text-slate-400">{ausencia.employee?.department || ''}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                      <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                      <span className="text-sm font-mono text-amber-700 dark:text-amber-300 font-medium">
                        {ausencia.fecha || 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="relative">
                      {ausencia.justificada ? (
                        <div className="group relative inline-flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 border border-emerald-500/30 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/20">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-emerald-400 rounded-full flex items-center justify-center">
                              <span className="text-slate-700 dark:text-white text-xs font-bold">✓</span>
                            </div>
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">{ausencia.motivo || 'Justificada'}</span>
                          </div>
                          <div className="absolute inset-0 bg-emerald-400 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                        </div>
                      ) : (
                        <div className="group relative inline-flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-red-500/10 to-rose-600/10 border border-red-500/30 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/20">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-red-400 rounded-full flex items-center justify-center">
                              <span className="text-slate-700 dark:text-white text-xs font-bold">✗</span>
                            </div>
                            <span className="text-xs font-bold text-red-700 dark:text-rose-300">{ausencia.motivo || 'Sin Justificar'}</span>
                          </div>
                          <div className="absolute inset-0 bg-red-400 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <UniversalPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={transformedData.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          loading={dynamicLoading}
          showPageSizeSelector={false}
        />
      </div>
    ) : (
      <div className="relative bg-gradient-to-br from-white dark:from-slate-800/40 to-slate-900/40 border border-gray-200 dark:border-slate-700/50 rounded-2xl p-12 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 via-red-500/5 to-pink-500/5"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-rose-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-red-500/10 to-transparent rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative flex flex-col items-center justify-center text-center space-y-6">
          {/* Icon */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 to-red-500/20 rounded-full blur-xl animate-pulse"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-slate-700/50 shadow-xl">
              <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          
          {/* Text content */}
          <div className="space-y-3 max-w-md">
            <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-200">
              Aplica filtros para ver las ausencias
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
        recordType="ausencias"
      />
    </div>
  );
};

"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useMemo } from 'react';
import { TarjetaTiempo, FiltrosTab } from '@/types/employee';
import { hikCentralService } from '@/services/hikcentral';
import { tarjetaTiempoCache } from '@/utils/cache';
import { tarjetaTiempoData } from '@/data/tarjetaTiempoData';

// Interface para datos jerárquicos
interface HierarchicalData {
  empresas: Array<{
    id: string;
    name: string;
    gerencias: Array<{
      id: string;
      name: string;
      departamentos: Array<{
        id: string;
        name: string;
      }>;
    }>;
  }>;
}

// Datos jerárquicos de ejemplo
const mockHierarchicalData: HierarchicalData = {
  empresas: [
    {
      id: 'tecnologia',
      name: 'Tecnología',
      gerencias: [
        {
          id: 'desarrollo',
          name: 'Desarrollo',
          departamentos: [
            { id: 'frontend', name: 'Desarrollo Frontend' },
            { id: 'backend', name: 'Desarrollo Backend' },
            { id: 'soporte', name: 'Soporte Técnico' }
          ]
        }
      ]
    },
    {
      id: 'rrhh',
      name: 'Recursos Humanos',
      gerencias: [
        {
          id: 'reclutamiento',
          name: 'Reclutamiento',
          departamentos: [
            { id: 'reclutamiento', name: 'Reclutamiento' },
            { id: 'capacitacion', name: 'Capacitación' },
            { id: 'administracion', name: 'Administración' }
          ]
        }
      ]
    },
    {
      id: 'operaciones',
      name: 'Operaciones',
      gerencias: [
        {
          id: 'logistica',
          name: 'Logística',
          departamentos: [
            { id: 'logistica', name: 'Logística' },
            { id: 'produccion', name: 'Producción' }
          ]
        }
      ]
    },
    {
      id: 'mantenimiento',
      name: 'Mantenimiento',
      gerencias: [
        {
          id: 'servicios',
          name: 'Servicios Generales',
          departamentos: [
            { id: 'servicios', name: 'Servicios Generales' },
            { id: 'preventivo', name: 'Mantenimiento Preventivo' }
          ]
        }
      ]
    },
    {
      id: 'logistica',
      name: 'Logística',
      gerencias: [
        {
          id: 'distribucion',
          name: 'Distribución',
          departamentos: [
            { id: 'distribucion', name: 'Distribución' },
            { id: 'transporte', name: 'Transporte' }
          ]
        }
      ]
    }
  ]
};

// Interface para estadísticas
interface Statistics {
  total: number;
  normal: number;
  ausente: number;
  tardanza: number;
  avgHoras: string;
  normalPercentage: string;
  ausentePercentage: string;
  tardanzaPercentage: string;
}

// Interface para estado de carga
interface LoadingState {
  isLoading: boolean;
  isFiltering: boolean;
  error: string | null;
}

interface DashboardContextType {
  data: TarjetaTiempo[];
  filteredData: TarjetaTiempo[];
  hierarchicalData: HierarchicalData;
  statistics: Statistics;
  loadingState: LoadingState;
  filters: FiltrosTab;
  setFilters: (filters: FiltrosTab) => void;
  setFilteredData: (data: TarjetaTiempo[]) => void;
  refreshData: () => void;
  clearCache: () => void;
  ausenciasFilters: any;
  setAusenciasFilters: (filters: any) => void;
  hasAusenciasFilters: boolean;
  ausenciasFilteredData: any[];
  setAusenciasFilteredData: (data: any[]) => void;
  llegadasTardiasFilters: any;
  setLlegadasTardiasFilters: (filters: any) => void;
  hasLlegadasTardiasFilters: boolean;
  llegadasTardiasFilteredData: any[];
  setLlegadasTardiasFilteredData: (data: any[]) => void;
  horasTrabajadasFilters: any;
  setHorasTrabajadasFilters: (filters: any) => void;
  hasHorasTrabajadasFilters: boolean;
  horasTrabajadasFilteredData: any[];
  setHorasTrabajadasFilteredData: (data: any[]) => void;
  // Datos base sin filtros para PDF general
  tarjetaTiempoBaseData: any[];
  setTarjetaTiempoBaseData: (data: any[]) => void;
  horasTrabajadasBaseData: any[];
  setHorasTrabajadasBaseData: (data: any[]) => void;
  llegadasTardiasBaseData: any[];
  setLlegadasTardiasBaseData: (data: any[]) => void;
  ausenciasBaseData: any[];
  setAusenciasBaseData: (data: any[]) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Estado para carga bajo demanda
  const [data, setData] = useState<TarjetaTiempo[]>([]);
  const [filteredData, setFilteredData] = useState<TarjetaTiempo[]>([]);
  const [filters, setFilters] = useState<FiltrosTab>({});
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    isFiltering: false,
    error: null
  });

  // Estado para filtros de ausencias
  const [ausenciasFilters, setAusenciasFilters] = useState<any>({});
  const [ausenciasFilteredData, setAusenciasFilteredData] = useState<any[]>([]);
  const hasAusenciasFilters = Object.values(ausenciasFilters).some(value => 
    value !== undefined && value !== '' && value !== null
  );

  // Estado para filtros de llegadas tardías
  const [llegadasTardiasFilters, setLlegadasTardiasFilters] = useState<any>({});
  const [llegadasTardiasFilteredData, setLlegadasTardiasFilteredData] = useState<any[]>([]);
  const hasLlegadasTardiasFilters = Object.values(llegadasTardiasFilters).some(value => 
    value !== undefined && value !== '' && value !== null
  );

  // Estado para filtros de horas trabajadas
  const [horasTrabajadasFilters, setHorasTrabajadasFilters] = useState<any>({});
  const [horasTrabajadasFilteredData, setHorasTrabajadasFilteredData] = useState<any[]>([]);
  const hasHorasTrabajadasFilters = Object.values(horasTrabajadasFilters).some(value => 
    value !== undefined && value !== '' && value !== null
  );

  // Estados para datos base sin filtros (para PDF general)
  const [tarjetaTiempoBaseData, setTarjetaTiempoBaseData] = useState<any[]>([]);
  const [horasTrabajadasBaseData, setHorasTrabajadasBaseData] = useState<any[]>([]);
  const [llegadasTardiasBaseData, setLlegadasTardiasBaseData] = useState<any[]>([]);
  const [ausenciasBaseData, setAusenciasBaseData] = useState<any[]>([]);

  // Cargar datos base inmediatamente al montar el contexto
  useEffect(() => {
    // Procesar datos de tarjeta de tiempo (aplanar el array de asistencia)
    const processedTarjetaData: any[] = [];
    const horasData: any[] = [];
    const tardiasData: any[] = [];
    const ausenciasData: any[] = [];

    tarjetaTiempoData.forEach(emp => {
      const direccion = emp.employee.department?.toLowerCase().includes('rrhh') ? 'dir_rrhh' : 'dir_operativa';

      emp.asistencia.forEach(registro => {
        // Datos para Tarjeta de Tiempo
        processedTarjetaData.push({
          id: emp.employee.id,
          nombre: emp.employee.name,
          organizacion: emp.employee.organization,
          fecha: registro.fecha,
          entrada: registro.entrada,
          salida: registro.salida,
          horasTrabajadas: registro.horasTrabajadas,
          estado: registro.estado
        });

        // Datos para Horas Trabajadas
        horasData.push({
          id: emp.employee.id,
          nombre: emp.employee.name,
          organizacion: emp.employee.organization,
          direccion,
          total: `${registro.horasTrabajadas}:00`,
          entrada: registro.entrada,
          salida: registro.salida,
          tardanza: registro.entrada > '08:00' ? '0:15' : '0:00',
          horasAusente: registro.estado === 'Ausente' ? '8:00' : '0:00'
        });

        // Datos para Llegadas Tardías
        if (registro.entrada > '08:00' || registro.estado === 'Tarde') {
          tardiasData.push({
            id: emp.employee.id,
            nombre: emp.employee.name,
            organizacion: emp.employee.organization,
            direccion,
            turno: 'Mañana',
            entradaReal: registro.entrada,
            salidaReal: registro.salida,
            horaNormal: '08:00',
            tardanza: registro.entrada > '08:00' ? '0:15' : '0:00'
          });
        }

        // Datos para Ausencias
        if (registro.estado === 'Ausente' || registro.horasTrabajadas === 0) {
          ausenciasData.push({
            id: emp.employee.id,
            nombre: emp.employee.name,
            organizacion: emp.employee.organization,
            direccion,
            fecha: registro.fecha,
            motivo: registro.estado === 'Ausente' ? 'No se registró asistencia' : 'Licencia médica',
            justificada: Math.random() > 0.5
          });
        }
      });
    });

    setTarjetaTiempoBaseData(processedTarjetaData);
    setHorasTrabajadasBaseData(horasData);
    setLlegadasTardiasBaseData(tardiasData);
    setAusenciasBaseData(ausenciasData);

    console.log('Datos base cargados en DashboardContext:', {
      tarjetaTiempo: processedTarjetaData.length,
      horasTrabajadas: horasData.length,
      llegadasTardias: tardiasData.length,
      ausencias: ausenciasData.length
    });
  }, []);

  // Función para cargar datos con caché
  const loadData = useCallback(async (activeFilters: FiltrosTab) => {
    try {
      setLoadingState(prev => ({ 
        ...prev, 
        isFiltering: true, 
        error: null 
      }));

      // Verificar caché primero
      const cacheKey = {
        gerencia: activeFilters.gerencia || '',
        departamento: activeFilters.departamento || '',
        fechaInicio: activeFilters.fechaInicio || '',
        fechaFin: activeFilters.fechaFin || '',
        busqueda: activeFilters.busqueda || '',
        estados: activeFilters.estados || ''
      };

      const cachedData = tarjetaTiempoCache.get(cacheKey);
      
      if (cachedData) {
        setData(cachedData);
        setFilteredData(cachedData);
        setLoadingState(prev => ({ ...prev, isFiltering: false }));
        return;
      }

      // Cargar desde servicio (simulación de API)
      const fetchedData = await hikCentralService.getTarjetaTiempo(activeFilters);
      
      // Aplicar filtros adicionales si es necesario
      let processedData = fetchedData;
      
      if (activeFilters.busqueda) {
        const searchTerm = activeFilters.busqueda.toLowerCase();
        processedData = processedData.filter(item => 
          item.employee.name.toLowerCase().includes(searchTerm) ||
          item.employee.id.toLowerCase().includes(searchTerm)
        );
      }

      if (activeFilters.estados) {
        const estadosArray = activeFilters.estados.split(',');
        processedData = processedData.filter(item => 
          estadosArray.includes(item.estado)
        );
      }

      // Guardar en caché
      tarjetaTiempoCache.set(cacheKey, processedData);
      
      setData(processedData);
      setFilteredData(processedData);
      
    } catch (error) {
      console.error('Error loading data:', error);
      setLoadingState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Error desconocido',
        isFiltering: false 
      }));
    } finally {
      setLoadingState(prev => ({ ...prev, isFiltering: false }));
    }
  }, []);

  // Cargar datos cuando cambian los filtros
  useEffect(() => {
    const hasFilters = Object.values(filters).some(value => value !== undefined && value !== '');
    
    if (hasFilters) {
      loadData(filters);
    } else {
      // Si no hay filtros, limpiar datos (carga bajo demanda)
      setData([]);
      setFilteredData([]);
      setLoadingState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: null 
      }));
    }
  }, [filters, loadData]);

  const calculateStatistics = (data: TarjetaTiempo[]): Statistics => {
    if (data.length === 0) {
      return {
        total: 0,
        normal: 0,
        ausente: 0,
        tardanza: 0,
        avgHoras: '0.0',
        normalPercentage: '0.0',
        ausentePercentage: '0.0',
        tardanzaPercentage: '0.0'
      };
    }

    const total = data.length;
    const normal = data.filter(item => item.estado === 'Normal').length;
    const ausente = data.filter(item => item.estado === 'Ausente').length;
    const tardanza = data.filter(item => item.estado === 'Tarde').length;
    const avgHoras = data.reduce((sum, item) => sum + item.horasTrabajadas, 0) / total || 0;

    return {
      total,
      normal,
      ausente,
      tardanza,
      avgHoras: avgHoras.toFixed(1),
      normalPercentage: ((normal / total) * 100).toFixed(1),
      ausentePercentage: ((ausente / total) * 100).toFixed(1),
      tardanzaPercentage: ((tardanza / total) * 100).toFixed(1)
    };
  };

  const statistics = calculateStatistics(filteredData);

  const refreshData = useCallback(() => {
    // Invalidar caché actual y recargar
    tarjetaTiempoCache.invalidate(filters);
    loadData(filters);
  }, [filters, loadData]);

  const clearCache = useCallback(() => {
    tarjetaTiempoCache.clear();
    setData([]);
    setFilteredData([]);
    setFilters({});
    setLoadingState({
      isLoading: false,
      isFiltering: false,
      error: null
    });
  }, []);

  return (
    <DashboardContext.Provider
      value={{
        data,
        filteredData,
        hierarchicalData: mockHierarchicalData,
        statistics,
        loadingState,
        filters,
        setFilters,
        setFilteredData,
        refreshData,
        clearCache,
        ausenciasFilters,
        setAusenciasFilters,
        hasAusenciasFilters,
        ausenciasFilteredData,
        setAusenciasFilteredData,
        llegadasTardiasFilters,
        setLlegadasTardiasFilters,
        hasLlegadasTardiasFilters,
        llegadasTardiasFilteredData,
        setLlegadasTardiasFilteredData,
        horasTrabajadasFilters,
        setHorasTrabajadasFilters,
        hasHorasTrabajadasFilters,
        horasTrabajadasFilteredData,
        setHorasTrabajadasFilteredData,
        // Datos base sin filtros
        tarjetaTiempoBaseData,
        setTarjetaTiempoBaseData,
        horasTrabajadasBaseData,
        setHorasTrabajadasBaseData,
        llegadasTardiasBaseData,
        setLlegadasTardiasBaseData,
        ausenciasBaseData,
        setAusenciasBaseData
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};

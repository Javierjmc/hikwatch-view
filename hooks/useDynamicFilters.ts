import { useState, useCallback, useEffect } from 'react';
import { FiltrosTab, TarjetaTiempo, HorasTrabajadas, LlegadaTardia, Ausencia } from '@/types/employee';
import { hikCentralService } from '@/services/hikcentral';
import { 
  tarjetaTiempoCache, 
  horasTrabajadasCache, 
  llegadasTardiasCache, 
  ausenciasCache,
  kpiCache 
} from '@/utils/cache';
import { useDebounceFilter } from './useDebounceFilter';

export type DataType = 'tarjetaTiempo' | 'horasTrabajadas' | 'llegadasTardias' | 'ausencias' | 'kpi';

interface UseDynamicFiltersOptions {
  dataType: DataType;
  debounceMs?: number;
  autoLoad?: boolean;
  cacheEnabled?: boolean;
}

interface UseDynamicFiltersReturn<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  filters: FiltrosTab;
  debouncedFilters: FiltrosTab;
  setFilters: (filters: FiltrosTab) => void;
  isDebouncing: boolean;
  applyFilters: (filters: FiltrosTab) => void;
  refresh: () => void;
  clearCache: () => void;
  cacheStats: {
    size: number;
    hitRate: number;
    memoryUsage: number;
  };
}

// Mapeo de tipos de datos a sus servicios y cachés
const dataConfig = {
  tarjetaTiempo: {
    service: hikCentralService.getTarjetaTiempo.bind(hikCentralService),
    cache: tarjetaTiempoCache
  },
  horasTrabajadas: {
    service: hikCentralService.getHorasTrabajadas.bind(hikCentralService),
    cache: horasTrabajadasCache
  },
  llegadasTardias: {
    service: hikCentralService.getLlegadasTardias.bind(hikCentralService),
    cache: llegadasTardiasCache
  },
  ausencias: {
    service: hikCentralService.getAusencias.bind(hikCentralService),
    cache: ausenciasCache
  },
  kpi: {
    service: hikCentralService.getKpiSummary.bind(hikCentralService),
    cache: kpiCache
  }
};

export const useDynamicFilters = <T>({
  dataType,
  debounceMs = 0,
  autoLoad = false,
  cacheEnabled = true
}: UseDynamicFiltersOptions): UseDynamicFiltersReturn<T> => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const config = dataConfig[dataType];
  const debouncedFilter = useDebounceFilter({ debounceMs });

  // Función para cargar datos
  const loadData = useCallback(async (filters: FiltrosTab) => {
    try {
      setLoading(true);
      setError(null);

      // Verificar caché primero
      if (cacheEnabled) {
        const cacheKey = {
          direccion: filters.direccion || '',
          gerencia: filters.gerencia || '',
          departamento: filters.departamento || '',
          fechaInicio: filters.fechaInicio || '',
          fechaFin: filters.fechaFin || '',
          busqueda: filters.busqueda || '',
          estados: filters.estados || '',
          severidad: filters.severidad || ''
        };

        const cachedData = config.cache.get(cacheKey);
        if (cachedData) {
          setData(cachedData as T[]);
          return;
        }
      }

      // Cargar desde servicio
      const fetchedData = await config.service(filters);
      
      // Aplicar filtros adicionales que no se manejan en el servicio
      let processedData = fetchedData;
      
      if (filters.busqueda && dataType !== 'kpi') {
        const searchTerm = filters.busqueda.toLowerCase();
        processedData = (processedData as any[]).filter((item: any) => {
          if (item.employee) {
            return item.employee.name.toLowerCase().includes(searchTerm) ||
                   item.employee.id.toLowerCase().includes(searchTerm);
          }
          return false;
        });
      }

      if (filters.estados && dataType === 'tarjetaTiempo') {
        const estadosArray = filters.estados.split(',');
        processedData = (processedData as TarjetaTiempo[]).filter(item => 
          estadosArray.includes(item.estado)
        );
      }

      // Guardar en caché
      if (cacheEnabled) {
        const cacheKey = {
          gerencia: filters.gerencia || '',
          departamento: filters.departamento || '',
          fechaInicio: filters.fechaInicio || '',
          fechaFin: filters.fechaFin || '',
          busqueda: filters.busqueda || '',
          estados: filters.estados || '',
          severidad: filters.severidad || ''
        };
        config.cache.set(cacheKey, processedData);
      }
      
      setData(processedData as T[]);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error(`Error loading ${dataType}:`, err);
    } finally {
      setLoading(false);
    }
  }, [dataType, config, cacheEnabled]);

  // Cargar datos cuando los filtros debounced cambian
  useEffect(() => {
    if (!autoLoad) return;

    const hasFilters = Object.values(debouncedFilter.debouncedFilters).some(
      value => value !== undefined && value !== ''
    );

    if (!hasFilters) {
      setData([]);
      setLoading(false);
      setError(null);
      return;
    }

    loadData(debouncedFilter.debouncedFilters);
  }, [debouncedFilter.debouncedFilters, loadData, autoLoad]);

  // Función para aplicar filtros manualmente (carga datos inmediatamente)
  const applyFilters = useCallback((filters: FiltrosTab) => {
    // Actualizar filtros y cargar datos inmediatamente
    debouncedFilter.immediateApply(filters);
    loadData(filters);
  }, [debouncedFilter, loadData]);

  // Función para refrescar datos
  const refresh = useCallback(() => {
    if (cacheEnabled) {
      config.cache.invalidate(debouncedFilter.debouncedFilters);
    }
    loadData(debouncedFilter.debouncedFilters);
  }, [debouncedFilter.debouncedFilters, loadData, config, cacheEnabled]);

  // Función para limpiar caché
  const clearCache = useCallback(() => {
    if (cacheEnabled) {
      config.cache.clear();
    }
    setData([]);
    setError(null);
  }, [config, cacheEnabled]);

  // Obtener estadísticas del caché
  const cacheStats = cacheEnabled ? config.cache.getStats() : {
    size: 0,
    hitRate: 0,
    memoryUsage: 0
  };

  return {
    data,
    loading,
    error,
    filters: debouncedFilter.filters,
    debouncedFilters: debouncedFilter.debouncedFilters,
    setFilters: debouncedFilter.setFilters,
    isDebouncing: debouncedFilter.isDebouncing,
    applyFilters,
    refresh,
    clearCache,
    cacheStats
  };
};

// Hook específico para Tarjeta de Tiempo
export const useTarjetaTiempoFilters = (options?: Partial<UseDynamicFiltersOptions>) => {
  return useDynamicFilters<TarjetaTiempo>({
    dataType: 'tarjetaTiempo',
    ...options
  });
};

// Hook específico para Horas Trabajadas
export const useHorasTrabajadasFilters = (options?: Partial<UseDynamicFiltersOptions>) => {
  return useDynamicFilters<HorasTrabajadas>({
    dataType: 'horasTrabajadas',
    ...options
  });
};

// Hook específico para Llegadas Tardías
export const useLlegadasTardiasFilters = (options?: Partial<UseDynamicFiltersOptions>) => {
  return useDynamicFilters<LlegadaTardia>({
    dataType: 'llegadasTardias',
    ...options
  });
};

// Hook específico para Ausencias
export const useAusenciasFilters = (options?: Partial<UseDynamicFiltersOptions>) => {
  return useDynamicFilters<Ausencia>({
    dataType: 'ausencias',
    ...options
  });
};

// Hook específico para KPIs
export const useKpiFilters = (options?: Partial<UseDynamicFiltersOptions>) => {
  return useDynamicFilters<any>({
    dataType: 'kpi',
    ...options
  });
};

// Hook para manejar múltiples tipos de datos simultáneamente
export const useMultiDataFilters = (dataTypes: DataType[]) => {
  const [activeDataType, setActiveDataType] = useState<DataType>(dataTypes[0]);
  
  const results = dataTypes.reduce((acc, dataType) => {
    acc[dataType] = useDynamicFilters({
      dataType,
      autoLoad: dataType === activeDataType
    });
    return acc;
  }, {} as Record<DataType, ReturnType<typeof useDynamicFilters>>);

  const switchDataType = useCallback((newDataType: DataType) => {
    setActiveDataType(newDataType);
    
    // Activar carga para el nuevo tipo y desactivar los demás
    Object.entries(results).forEach(([type, hook]) => {
      if (type === newDataType) {
        // El hook se recargará automáticamente por el efecto autoLoad
      } else {
        // Limpiar datos de los tipos inactivos
        hook.clearCache();
      }
    });
  }, [results]);

  return {
    activeDataType,
    setActiveDataType: switchDataType,
    results,
    currentData: results[activeDataType]
  };
};

// Hook para estadísticas de caché globales
export const useGlobalCacheStats = () => {
  const getStats = useCallback(() => {
    return {
      tarjetaTiempo: tarjetaTiempoCache.getStats(),
      horasTrabajadas: horasTrabajadasCache.getStats(),
      llegadasTardias: llegadasTardiasCache.getStats(),
      ausencias: ausenciasCache.getStats(),
      kpi: kpiCache.getStats()
    };
  }, []);

  const clearAllCache = useCallback(() => {
    tarjetaTiempoCache.clear();
    horasTrabajadasCache.clear();
    llegadasTardiasCache.clear();
    ausenciasCache.clear();
    kpiCache.clear();
  }, []);

  const getTotalMemoryUsage = useCallback(() => {
    const stats = getStats();
    return Object.values(stats).reduce((total, stat) => total + stat.memoryUsage, 0);
  }, [getStats]);

  return {
    getStats,
    clearAllCache,
    getTotalMemoryUsage
  };
};

import { useState, useEffect, useCallback, useRef } from 'react';
import { FiltrosTab } from '@/types/employee';

interface UseDebounceFilterOptions {
  debounceMs?: number;
  onFiltersChange?: (filters: FiltrosTab) => void;
}

interface UseDebounceFilterReturn {
  filters: FiltrosTab;
  debouncedFilters: FiltrosTab;
  setFilters: (filters: FiltrosTab) => void;
  isDebouncing: boolean;
  cancelPending: () => void;
  immediateApply: (filters: FiltrosTab) => void;
  abortSignal: () => AbortSignal | undefined;
}

export const useDebounceFilter = ({
  debounceMs = 300,
  onFiltersChange
}: UseDebounceFilterOptions = {}): UseDebounceFilterReturn => {
  const [filters, setFilters] = useState<FiltrosTab>({});
  const [debouncedFilters, setDebouncedFilters] = useState<FiltrosTab>({});
  const [isDebouncing, setIsDebouncing] = useState(false);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingFiltersRef = useRef<FiltrosTab | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Cancelar timeout y peticiones pendientes
  const cancelPending = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    pendingFiltersRef.current = null;
    setIsDebouncing(false);
  }, []);

  // Aplicar filtros inmediatamente (sin debounce)
  const immediateApply = useCallback((newFilters: FiltrosTab) => {
    cancelPending();
    setFilters(newFilters);
    setDebouncedFilters(newFilters);
    onFiltersChange?.(newFilters);
  }, [cancelPending, onFiltersChange]);

  // Manejar cambios en filtros con debounce
  const handleFiltersChange = useCallback((newFilters: FiltrosTab) => {
    setFilters(newFilters);
    setIsDebouncing(true);
    
    // Cancelar timeout anterior
    cancelPending();
    
    // Guardar filtros pendientes
    pendingFiltersRef.current = newFilters;
    
    // Crear nuevo AbortController para cancelación
    abortControllerRef.current = new AbortController();
    
    // Configurar nuevo timeout
    timeoutRef.current = setTimeout(() => {
      if (pendingFiltersRef.current) {
        const filtersToApply = { ...pendingFiltersRef.current };
        
        // Limpiar valores undefined/vacíos
        const cleanedFilters: FiltrosTab = {};
        Object.entries(filtersToApply).forEach(([key, value]) => {
          if (value !== undefined && value !== '' && value !== null) {
            cleanedFilters[key as keyof FiltrosTab] = value;
          }
        });
        
        setDebouncedFilters(cleanedFilters);
        onFiltersChange?.(cleanedFilters);
        pendingFiltersRef.current = null;
        setIsDebouncing(false);
      }
      
      timeoutRef.current = null;
      abortControllerRef.current = null;
    }, debounceMs);
  }, [cancelPending, onFiltersChange, debounceMs]);

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      cancelPending();
    };
  }, [cancelPending]);

  // Obtener AbortController actual para cancelación de peticiones
  const getCurrentAbortSignal = useCallback(() => {
    return abortControllerRef.current?.signal;
  }, []);

  return {
    filters,
    debouncedFilters,
    setFilters: handleFiltersChange,
    isDebouncing,
    cancelPending,
    immediateApply,
    abortSignal: getCurrentAbortSignal
  };
};

// Hook adicional para manejar peticiones con cancelación
export const useCancellableFetch = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const execute = useCallback(async <T>(
    fetchFn: (signal: AbortSignal) => Promise<T>
  ): Promise<T | null> => {
    try {
      // Cancelar petición anterior
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Crear nuevo AbortController
      abortControllerRef.current = new AbortController();
      
      setIsLoading(true);
      setError(null);
      
      const result = await fetchFn(abortControllerRef.current.signal);
      
      return result;
    } catch (err) {
      // No mostrar error si la petición fue cancelada
      if (err instanceof Error && err.name === 'AbortError') {
        return null;
      }
      
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  }, []);

  // Limpiar al desmontar
  useEffect(() => {
    return () => {
      cancel();
    };
  }, [cancel]);

  return {
    execute,
    isLoading,
    error,
    cancel
  };
};

// Hook combinado para filtros con peticiones cancelables
export const useFilterWithFetch = <T,>(
  fetchFn: (filters: FiltrosTab, signal: AbortSignal) => Promise<T>,
  options: UseDebounceFilterOptions & {
    initialFilters?: FiltrosTab;
    onSuccess?: (data: T) => void;
    onError?: (error: string) => void;
  } = {}
) => {
  const [data, setData] = useState<T | null>(null);
  const debouncedFilter = useDebounceFilter(options);
  const cancellableFetch = useCancellableFetch();

  // Ejecutar petición cuando los filtros debounced cambian
  useEffect(() => {
    const hasFilters = Object.values(debouncedFilter.debouncedFilters).some(
      value => value !== undefined && value !== ''
    );

    if (!hasFilters) {
      setData(null);
      return;
    }

    const executeFetch = async () => {
      try {
        const result = await cancellableFetch.execute(async (signal) => {
          return await fetchFn(debouncedFilter.debouncedFilters, signal);
        });

        if (result !== null) {
          setData(result);
          options.onSuccess?.(result);
        }
      } catch (err) {
        if (err instanceof Error) {
          options.onError?.(err.message);
        }
      }
    };

    executeFetch();
  }, [debouncedFilter.debouncedFilters, fetchFn, cancellableFetch, options]);

  return {
    data,
    isLoading: cancellableFetch.isLoading,
    error: cancellableFetch.error,
    filters: debouncedFilter.filters,
    debouncedFilters: debouncedFilter.debouncedFilters,
    setFilters: debouncedFilter.setFilters,
    isDebouncing: debouncedFilter.isDebouncing,
    cancelPending: debouncedFilter.cancelPending,
    immediateApply: debouncedFilter.immediateApply,
    refresh: () => debouncedFilter.immediateApply(debouncedFilter.filters)
  };
};

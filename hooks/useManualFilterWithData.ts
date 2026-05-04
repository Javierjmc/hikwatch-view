import { useState, useCallback, useEffect } from 'react';
import { useManualFilters } from './useManualFilters';

interface UseManualFilterWithDataOptions<T, F> {
  initialFilters?: F;
  fetchFn: (filters: F) => Promise<T[]>;
  cacheKey?: string;
}

interface UseManualFilterWithDataReturn<T, F> {
  data: T[];
  loading: boolean;
  error: string | null;
  pendingFilters: F;
  appliedFilters: F;
  hasPendingChanges: boolean;
  setPendingFilters: (filters: F | ((prev: F) => F)) => void;
  updatePendingFilter: <K extends keyof F>(key: K, value: F[K]) => void;
  applyFilters: () => void;
  resetToApplied: () => void;
  clearAll: () => void;
  refresh: () => void;
}

export const useManualFilterWithData = <T, F extends Record<string, any>>(
  options: UseManualFilterWithDataOptions<T, F>
): UseManualFilterWithDataReturn<T, F> => {
  const { initialFilters = {} as F, fetchFn } = options;

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAppliedFilters, setHasAppliedFilters] = useState(false);

  const handleApplyFilters = useCallback(async (filters: F) => {
    const hasFilters = Object.values(filters).some(v => v !== undefined && v !== '' && v !== null);
    
    if (!hasFilters) {
      setData([]);
      setHasAppliedFilters(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await fetchFn(filters);
      setData(result);
      setHasAppliedFilters(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  const {
    pendingFilters,
    appliedFilters,
    hasPendingChanges,
    setPendingFilters,
    updatePendingFilter,
    applyFilters: baseApplyFilters,
    resetToApplied,
    clearAll: baseClearAll
  } = useManualFilters<F>({
    initialFilters,
    onApply: handleApplyFilters
  });

  const applyFilters = useCallback(() => {
    baseApplyFilters();
  }, [baseApplyFilters]);

  const clearAll = useCallback(() => {
    baseClearAll();
    setHasAppliedFilters(false);
  }, [baseClearAll]);

  const refresh = useCallback(() => {
    if (hasAppliedFilters) {
      handleApplyFilters(appliedFilters);
    }
  }, [handleApplyFilters, appliedFilters, hasAppliedFilters]);

  return {
    data,
    loading,
    error,
    pendingFilters,
    appliedFilters,
    hasPendingChanges,
    setPendingFilters,
    updatePendingFilter,
    applyFilters,
    resetToApplied,
    clearAll,
    refresh
  };
};

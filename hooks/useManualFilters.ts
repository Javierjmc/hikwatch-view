import { useState, useCallback, useMemo } from 'react';

interface UseManualFiltersOptions<T> {
  initialFilters?: T;
  onApply?: (filters: T) => void;
}

interface UseManualFiltersReturn<T> {
  pendingFilters: T;
  appliedFilters: T;
  hasPendingChanges: boolean;
  setPendingFilters: (filters: T | ((prev: T) => T)) => void;
  updatePendingFilter: <K extends keyof T>(key: K, value: T[K]) => void;
  applyFilters: () => void;
  resetToApplied: () => void;
  clearAll: () => void;
}

export const useManualFilters = <T extends Record<string, any>>(
  options: UseManualFiltersOptions<T> = {}
): UseManualFiltersReturn<T> => {
  const { initialFilters = {} as T, onApply } = options;

  const [pendingFilters, setPendingFiltersState] = useState<T>(initialFilters);
  const [appliedFilters, setAppliedFiltersState] = useState<T>(initialFilters);

  const hasPendingChanges = useMemo(() => {
    return JSON.stringify(pendingFilters) !== JSON.stringify(appliedFilters);
  }, [pendingFilters, appliedFilters]);

  const setPendingFilters = useCallback((filters: T | ((prev: T) => T)) => {
    setPendingFiltersState(filters);
  }, []);

  const updatePendingFilter = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setPendingFiltersState(prev => ({ ...prev, [key]: value }));
  }, []);

  const applyFilters = useCallback(() => {
    setAppliedFiltersState(pendingFilters);
    onApply?.(pendingFilters);
  }, [pendingFilters, onApply]);

  const resetToApplied = useCallback(() => {
    setPendingFiltersState(appliedFilters);
  }, [appliedFilters]);

  const clearAll = useCallback(() => {
    const cleared = {} as T;
    setPendingFiltersState(cleared);
    setAppliedFiltersState(cleared);
    onApply?.(cleared);
  }, [onApply]);

  return {
    pendingFilters,
    appliedFilters,
    hasPendingChanges,
    setPendingFilters,
    updatePendingFilter,
    applyFilters,
    resetToApplied,
    clearAll
  };
};

import { useState, useEffect } from 'react';
import { KpiSummary, FiltrosTab } from '../types/index';
import { hikCentralService } from '../services/hikcentral';

export interface UseKpiDataReturn {
  data: KpiSummary | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useKpiData = (filtros?: FiltrosTab): UseKpiDataReturn => {
  const [data, setData] = useState<KpiSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const kpiData = await hikCentralService.getKpiSummary(filtros);
      setData(kpiData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error fetching KPI data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Configurar actualización automática cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
    }, 30000); // 30 segundos

    return () => clearInterval(interval);
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData
  };
};

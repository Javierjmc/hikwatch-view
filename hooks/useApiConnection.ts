import { useState, useEffect } from 'react';
import { HikCentralConfig, ApiConnectionStatus } from '../types/index';
import { hikCentralService } from '../services/hikcentral';
import { AuthService } from '../services/auth';

export interface UseApiConnectionReturn {
  config: HikCentralConfig | null;
  status: ApiConnectionStatus;
  loading: boolean;
  connect: (config: HikCentralConfig) => Promise<boolean>;
  disconnect: () => void;
  saveConfig: (config: HikCentralConfig) => void;
}

export const useApiConnection = (): UseApiConnectionReturn => {
  const [config, setConfig] = useState<HikCentralConfig | null>(null);
  const [status, setStatus] = useState<ApiConnectionStatus>({ connected: false });
  const [loading, setLoading] = useState(false);

  // Cargar configuración guardada al montar
  useEffect(() => {
    const savedConfig = AuthService.getConfig();
    if (savedConfig) {
      setConfig(savedConfig);
      // Intentar conectar automáticamente
      connect(savedConfig);
    }
  }, []);

  const connect = async (newConfig: HikCentralConfig): Promise<boolean> => {
    try {
      setLoading(true);
      const connected = await hikCentralService.configureConnection(newConfig);
      const newStatus = hikCentralService.getConnectionStatus();
      
      setStatus(newStatus);
      if (connected) {
        setConfig(newConfig);
      }
      
      return connected;
    } catch (error) {
      const errorStatus: ApiConnectionStatus = {
        connected: false,
        error: error instanceof Error ? error.message : 'Error de conexión'
      };
      setStatus(errorStatus);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const disconnect = () => {
    AuthService.clearConfig();
    setConfig(null);
    setStatus({ connected: false });
  };

  const saveConfig = (newConfig: HikCentralConfig) => {
    AuthService.saveConfig(newConfig);
    setConfig(newConfig);
  };

  return {
    config,
    status,
    loading,
    connect,
    disconnect,
    saveConfig
  };
};

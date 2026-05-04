"use client";

import React, { useState } from 'react';
import { X, Server, Key, Calendar, Power, AlertCircle, CheckCircle } from 'lucide-react';
import { HikCentralConfig } from '../types/api';

interface ApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: HikCentralConfig) => void;
  initialConfig?: HikCentralConfig;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialConfig
}) => {
  const [config, setConfig] = useState<HikCentralConfig>({
    host: initialConfig?.host || '',
    appKey: initialConfig?.appKey || '',
    appSecret: initialConfig?.appSecret || '',
    useHttps: initialConfig?.useHttps ?? true
  });

  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [connectionMessage, setConnectionMessage] = useState('');

  const handleInputChange = (field: keyof HikCentralConfig, value: string | boolean) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const testConnection = async () => {
    if (!config.host || !config.appKey || !config.appSecret) {
      setConnectionStatus('error');
      setConnectionMessage('Por favor completa todos los campos');
      return;
    }

    setIsConnecting(true);
    setConnectionStatus('testing');
    setConnectionMessage('Probando conexión...');

    try {
      // Simulate API connection test
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // For now, simulate successful connection
      setConnectionStatus('success');
      setConnectionMessage('Conexión exitosa con HikCentral');
    } catch (error) {
      setConnectionStatus('error');
      setConnectionMessage('Error de conexión: ' + (error as Error).message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSave = () => {
    if (!config.host || !config.appKey || !config.appSecret) {
      setConnectionStatus('error');
      setConnectionMessage('Por favor completa todos los campos');
      return;
    }

    onSave(config);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-300 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Server className="w-5 h-5 text-blue-500 dark:text-blue-200" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-700 dark:text-white">Configuración API HikCentral</h2>
              <p className="text-sm text-slate-400 dark:text-slate-500">Professional OpenAPI v2.6.1</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Server Configuration */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-700 dark:text-white flex items-center gap-2">
              <Server className="w-4 h-4" />
              Configuración del Servidor
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-500 dark:text-slate-400">Servidor (IP:PUERTO)</label>
                <input
                  type="text"
                  placeholder="192.168.1.100:443"
                  value={config.host}
                  onChange={(e) => handleInputChange('host', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-500 dark:text-slate-400">Protocolo</label>
                <select
                  value={config.useHttps ? 'https' : 'http'}
                  onChange={(e) => handleInputChange('useHttps', e.target.value === 'https')}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-700 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                >
                  <option value="https">HTTPS</option>
                  <option value="http">HTTP</option>
                </select>
              </div>
            </div>
          </div>

          {/* Authentication */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-700 dark:text-white flex items-center gap-2">
              <Key className="w-4 h-4" />
              Autenticación
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-500 dark:text-slate-400">App Key</label>
                <input
                  type="text"
                  placeholder="Tu App Key de HikCentral"
                  value={config.appKey}
                  onChange={(e) => handleInputChange('appKey', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-500 dark:text-slate-400">App Secret</label>
                <input
                  type="password"
                  placeholder="Tu App Secret de HikCentral"
                  value={config.appSecret}
                  onChange={(e) => handleInputChange('appSecret', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Date Range */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-700 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Rango de Fechas
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-slate-500 dark:text-slate-400">Fecha Inicio</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-700 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-500 dark:text-slate-400">Fecha Fin</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-700 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          </div>

          {/* Connection Status */}
          {connectionStatus !== 'idle' && (
            <div className={`p-4 rounded-lg border ${
              connectionStatus === 'success' 
                ? 'bg-green-500/10 border-green-500/30'
                : connectionStatus === 'error'
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-blue-500/10 border-blue-500/30'
            }`}>
              <div className="flex items-center gap-3">
                {connectionStatus === 'testing' && (
                  <div className="animate-spin">
                    <Power className="w-5 h-5 text-blue-500 dark:text-blue-200" />
                  </div>
                )}
                {connectionStatus === 'success' && (
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                )}
                {connectionStatus === 'error' && (
                  <AlertCircle className="w-5 h-5 text-red-500 dark:text-rose-200" />
                )}
                <span className={`text-sm ${
                  connectionStatus === 'success' 
                    ? 'text-green-600 dark:text-green-400'
                    : connectionStatus === 'error'
                    ? 'text-red-500 dark:text-rose-200'
                    : 'text-blue-500 dark:text-blue-200'
                }`}>
                  {connectionMessage}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-300 dark:border-gray-700">
          <div className="text-xs text-slate-400 dark:text-slate-500">
            Endpoint: /artemis/api/acs/v1/door/events
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={testConnection}
              disabled={isConnecting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:opacity-50 text-slate-700 dark:text-white rounded-lg transition-colors flex items-center gap-2"
            >
              {isConnecting ? (
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Power className="w-4 h-4" />
              )}
              Probar Conexión
            </button>
            
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 hover:bg-gray-600 text-slate-700 dark:text-white rounded-lg transition-colors"
            >
              Cancelar
            </button>
            
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-slate-700 dark:text-white rounded-lg transition-colors"
            >
              Guardar Configuración
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

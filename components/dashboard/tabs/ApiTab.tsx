"use client";

import React, { useState } from 'react';
import { useApiConnection } from '../../../hooks/useApiConnection';
import { AuthService } from '../../../services/auth';

export const ApiTab: React.FC = () => {
  const { config, status, loading, connect, saveConfig } = useApiConnection();
  const [formData, setFormData] = useState({
    host: config?.host || '192.168.1.100:443',
    appKey: config?.appKey || '',
    appSecret: config?.appSecret || '',
    useHttps: config?.useHttps !== false,
    dateStart: new Date().toISOString().split('T')[0],
    dateEnd: new Date().toISOString().split('T')[0]
  });

  const [logs, setLogs] = useState<string[]>([
    '[INFO] Dashboard cargado — 1728 empleados, 1322 con organización asignada.',
    '[API] Endpoint: POST /artemis/api/acs/v1/door/events',
    '[API] Org: OrgIndexCode + OrgName en endpoint de personas'
  ]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleConnect = async () => {
    const validation = AuthService.validateConfig({
      host: formData.host,
      appKey: formData.appKey,
      appSecret: formData.appSecret,
      useHttps: formData.useHttps
    });

    if (!validation.valid) {
      setLogs(prev => [
        ...prev,
        `[ERROR] ${validation.errors.join(', ')}`
      ]);
      return;
    }

    setLogs(prev => [
      ...prev,
      '[INFO] Intentando conectar con HikCentral API...'
    ]);

    const newConfig = {
      host: formData.host,
      appKey: formData.appKey,
      appSecret: formData.appSecret,
      useHttps: formData.useHttps
    };

    saveConfig(newConfig);
    const connected = await connect(newConfig);

    if (connected) {
      setLogs(prev => [
        ...prev,
        '[SUCCESS] Conexión establecida con HikCentral Professional OpenAPI v2.6.1'
      ]);
    } else {
      setLogs(prev => [
        ...prev,
        '[ERROR] Falló la conexión con la API. Verifique credenciales y conexión de red.'
      ]);
    }
  };

  const getStatusColor = () => {
    if (loading) return 'bg-yellow-500';
    if (status.connected) return 'bg-green-500';
    return 'bg-red-500';
  };

  const getStatusText = () => {
    if (loading) return 'CONECTANDO';
    if (status.connected) return 'CONECTADO';
    return 'DESCONECTADO';
  };

  return (
    <div className="space-y-6">
      {/* Configuración de API */}
      <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="p-5 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border-b border-gray-300 dark:border-gray-400 dark:border-gray-600 flex justify-between items-center">
          <div>
            <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
              ⚡ Conexión API — HikCentral Professional OpenAPI v2.6.1
            </div>
            <div className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-1">
              POST /artemis/api/acs/v1/door/events &nbsp;·&nbsp; OrgIndexCode / OrgName en personas
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold text-slate-700 dark:text-white ${getStatusColor()}`}>
            ● {getStatusText()}
          </div>
        </div>
        
        <div className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
                SERVIDOR (IP:PUERTO)
              </label>
              <input
                type="text"
                value={formData.host}
                onChange={(e) => handleInputChange('host', e.target.value)}
                placeholder="192.168.1.100:443"
                className="w-full bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
                APP KEY
              </label>
              <input
                type="text"
                value={formData.appKey}
                onChange={(e) => handleInputChange('appKey', e.target.value)}
                placeholder="tu_app_key"
                className="w-full bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
                APP SECRET
              </label>
              <input
                type="password"
                value={formData.appSecret}
                onChange={(e) => handleInputChange('appSecret', e.target.value)}
                placeholder="tu_app_secret"
                className="w-full bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
                USAR HTTPS
              </label>
              <select
                value={formData.useHttps ? 'true' : 'false'}
                onChange={(e) => handleInputChange('useHttps', e.target.value === 'true')}
                className="w-full bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              >
                <option value="true">Sí</option>
                <option value="false">No</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
                FECHA INICIO
              </label>
              <input
                type="date"
                value={formData.dateStart}
                onChange={(e) => handleInputChange('dateStart', e.target.value)}
                className="w-full bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2">
                FECHA FIN
              </label>
              <input
                type="date"
                value={formData.dateEnd}
                onChange={(e) => handleInputChange('dateEnd', e.target.value)}
                className="w-full bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              />
            </div>
          </div>
          
          <div className="mt-6">
            <button
              onClick={handleConnect}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:opacity-50 text-slate-700 dark:text-white font-medium py-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Conectando...
                </>
              ) : (
                <>
                  🔌 CONECTAR
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Logs de API */}
      <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="p-5 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border-b border-gray-300 dark:border-gray-400 dark:border-gray-600">
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
            📋 Logs de Conexión
          </h3>
        </div>
        
        <div className="p-5 bg-black/40 font-mono text-xs">
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-blue-500 dark:text-blue-200">
                  {log.startsWith('[SUCCESS]') && '[SUCCESS]'}
                  {log.startsWith('[ERROR]') && '[ERROR]'}
                  {log.startsWith('[INFO]') && '[INFO]'}
                  {log.startsWith('[API]') && '[API]'}
                </span>
                <span className="text-slate-400">
                  {log.replace(/^\[(SUCCESS|ERROR|INFO|API)\]\s*/, '')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ejemplo de Request */}
      <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="p-5 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border-b border-gray-300 dark:border-gray-400 dark:border-gray-600">
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
            💻 Ejemplo de Request
          </h3>
        </div>
        
        <div className="p-5 bg-black/40 font-mono text-xs">
          <div className="text-blue-500 dark:text-blue-200 mb-2">POST</div>
          <div className="text-slate-400 mb-4">/artemis/api/acs/v1/door/events</div>
          <div className="text-slate-400">
            {'{ "startTime":"' + formData.dateStart + 'T00:00:00+00:00", "endTime":"' + formData.dateEnd + 'T23:59:59+00:00",'}
          </div>
          <div className="text-slate-400 ml-4">
            {"  \"eventType\":197151, \"pageNo\":1, \"pageSize\":500 }"}
          </div>
          <div className="mt-4 text-slate-400 dark:text-slate-500">
            <span className="text-blue-500 dark:text-blue-200">//</span> Filtrar por organización:
          </div>
        </div>
      </div>
    </div>
  );
};

"use client";

import React from 'react';

interface RecordDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: any;
  recordType: 'tarjetaTiempo' | 'ausencias' | 'horasTrabajadas' | 'llegadasTardias';
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({
  isOpen,
  onClose,
  record,
  recordType
}) => {
  if (!isOpen || !record) return null;

  const getModalTitle = () => {
    switch (recordType) {
      case 'tarjetaTiempo':
        return 'Detalles de Tarjeta de Tiempo';
      case 'ausencias':
        return 'Detalles de Ausencia';
      case 'horasTrabajadas':
        return 'Detalles de Horas Trabajadas';
      case 'llegadasTardias':
        return 'Detalles de Llegada Tardía';
      default:
        return 'Detalles del Registro';
    }
  };

  const getModalColor = () => {
    switch (recordType) {
      case 'tarjetaTiempo':
        return 'from-blue-600 to-blue-800';
      case 'ausencias':
        return 'from-red-600 to-red-800';
      case 'horasTrabajadas':
        return 'from-green-600 to-green-800';
      case 'llegadasTardias':
        return 'from-amber-600 to-amber-800';
      default:
        return 'from-gray-600 to-gray-800';
    }
  };

  const renderTarjetaTiempoDetails = () => (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">ID Empleado:</span>
            <span className="text-sm font-mono text-slate-700 dark:text-white">{record.employee?.id || record.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Nombre:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.employee?.name || record.nombre}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Departamento:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.employee?.department || record.departamento}</span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Entrada:</span>
            <span className="text-sm font-mono text-green-600 dark:text-green-400">{record.entrada}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Salida:</span>
            <span className="text-sm font-mono text-blue-500 dark:text-blue-200">{record.salida}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Horas:</span>
            <span className="text-sm font-mono text-yellow-600 dark:text-yellow-400">{record.horasTrabajadas}h</span>
          </div>
        </div>
      </div>
      <div className="mt-4 p-3 bg-gray-200/50 dark:bg-gray-100 dark:bg-gray-800/50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 dark:text-slate-500">Estado:</span>
          <span className={`text-xs px-2 py-1 rounded-full ${
            record.estado === 'Normal' ? 'bg-green-100 dark:bg-green-600/20 text-green-600 dark:text-green-400 border border-green-400/50 dark:border-green-600/50' :
            record.estado === 'Tardanza' ? 'bg-amber-100 dark:bg-amber-600/20 text-amber-500 dark:text-amber-200 border border-amber-400/50 dark:border-amber-600/50' :
            'bg-red-100 dark:bg-red-600/20 text-red-500 dark:text-rose-200 border border-red-400/50 dark:border-red-600/50'
          }`}>
            {record.estado}
          </span>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-slate-400 dark:text-slate-500">Registros:</span>
          <span className="text-sm font-mono text-slate-700 dark:text-white">{record.registros}</span>
        </div>
      </div>
    </>
  );

  const renderAusenciasDetails = () => (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">ID Empleado:</span>
            <span className="text-sm font-mono text-slate-700 dark:text-white">{record.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Nombre:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.nombre}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Fecha:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.fecha}</span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Motivo:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.motivo}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Justificada:</span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              record.justificada ? 'bg-green-100 dark:bg-green-600/20 text-green-600 dark:text-green-400 border border-green-400/50 dark:border-green-600/50' :
              'bg-red-100 dark:bg-red-600/20 text-red-500 dark:text-rose-200 border border-red-400/50 dark:border-red-600/50'
            }`}>
              {record.justificada ? 'Sí' : 'No'}
            </span>
          </div>
        </div>
      </div>
      <div className="mt-4 p-3 bg-gray-200/50 dark:bg-gray-100 dark:bg-gray-800/50 rounded-lg">
        <div className="text-xs text-slate-400 dark:text-slate-500 mb-1">Organización:</div>
        <div className="text-sm text-slate-700 dark:text-white">{record.organizacion}</div>
      </div>
    </>
  );

  const renderHorasTrabajadasDetails = () => (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">ID Empleado:</span>
            <span className="text-sm font-mono text-slate-700 dark:text-white">{record.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Nombre:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.nombre}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Total Horas:</span>
            <span className="text-sm font-mono text-green-600 dark:text-green-400">{record.total}</span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Entrada:</span>
            <span className="text-sm font-mono text-blue-500 dark:text-blue-200">{record.entrada}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Salida:</span>
            <span className="text-sm font-mono text-purple-500 dark:text-purple-200">{record.salida}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Tardanza:</span>
            <span className="text-sm font-mono text-amber-500 dark:text-amber-200">{record.tardanza}</span>
          </div>
        </div>
      </div>
      <div className="mt-4 p-3 bg-gray-200/50 dark:bg-gray-100 dark:bg-gray-800/50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 dark:text-slate-500">Horas Ausente:</span>
          <span className="text-sm font-mono text-red-500 dark:text-rose-200">{record.horasAusente}</span>
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-500 mt-2">Organización:</div>
        <div className="text-sm text-slate-700 dark:text-white">{record.organizacion}</div>
      </div>
    </>
  );

  const renderLlegadasTardiasDetails = () => (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">ID Empleado:</span>
            <span className="text-sm font-mono text-slate-700 dark:text-white">{record.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Nombre:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.nombre}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Turno:</span>
            <span className="text-sm text-slate-700 dark:text-white">{record.turno}</span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Entrada Real:</span>
            <span className="text-sm font-mono text-red-500 dark:text-rose-200">{record.entradaReal}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Salida Real:</span>
            <span className="text-sm font-mono text-blue-500 dark:text-blue-200">{record.salidaReal}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Hora Normal:</span>
            <span className="text-sm font-mono text-green-600 dark:text-green-400">{record.horaNormal}</span>
          </div>
        </div>
      </div>
      <div className="mt-4 p-3 bg-gray-200/50 dark:bg-gray-100 dark:bg-gray-800/50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400 dark:text-slate-500">Tardanza:</span>
          <span className="text-lg font-mono text-amber-500 dark:text-amber-200">{record.tardanza}</span>
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-500 mt-2">Organización:</div>
        <div className="text-sm text-slate-700 dark:text-white">{record.organizacion}</div>
      </div>
    </>
  );

  const renderDetails = () => {
    switch (recordType) {
      case 'tarjetaTiempo':
        return renderTarjetaTiempoDetails();
      case 'ausencias':
        return renderAusenciasDetails();
      case 'horasTrabajadas':
        return renderHorasTrabajadasDetails();
      case 'llegadasTardias':
        return renderLlegadasTardiasDetails();
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className={`bg-gradient-to-r ${getModalColor()} p-6 relative`}>
          <div className="absolute top-4 right-4">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4 text-slate-700 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <h2 className="text-xl font-bold text-slate-700 dark:text-white">{getModalTitle()}</h2>
          <p className="text-sm text-slate-700 dark:text-white/80 mt-1">Información completa del registro</p>
        </div>

        {/* Content */}
        <div className="p-6">
          {renderDetails()}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-300 dark:border-gray-700 p-4 bg-gray-200/50 dark:bg-gray-100 dark:bg-gray-800/50">
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-lg text-slate-400 dark:text-slate-500 hover:border-gray-500 hover:text-slate-400 transition-colors"
            >
              Cerrar
            </button>
            <button
              onClick={onClose}
              className={`px-4 py-2 text-sm bg-gradient-to-r ${getModalColor()} text-slate-700 dark:text-white rounded-lg hover:opacity-90 transition-opacity`}
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

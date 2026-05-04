'use client'

import React, { useState, useCallback } from 'react'
import { Search, X, ChevronDown, Clock, User, AlertTriangle } from 'lucide-react'
import { FiltrosTab } from '../types'

interface DynamicFilterAdaptedProps {
  onFilterChange: (filtros: FiltrosTab) => void
}

// Datos de ejemplo para la jerarquía (deberían venir de un servicio)
const mockGerencias = [
  { id: 'ger1', name: 'Gerencia de Tecnología' },
  { id: 'ger2', name: 'Gerencia de Recursos Humanos' },
  { id: 'ger3', name: 'Gerencia de Operaciones' }
]

const mockDepartamentos = [
  { id: 'dep1', name: 'Desarrollo', gerenciaId: 'ger1' },
  { id: 'dep2', name: 'Infraestructura', gerenciaId: 'ger1' },
  { id: 'dep3', name: 'QA', gerenciaId: 'ger1' },
  { id: 'dep4', name: 'Contratación', gerenciaId: 'ger2' },
  { id: 'dep5', name: 'Capacitación', gerenciaId: 'ger2' },
  { id: 'dep6', name: 'Logística', gerenciaId: 'ger3' },
  { id: 'dep7', name: 'Producción', gerenciaId: 'ger3' }
]

export const DynamicFilterAdapted: React.FC<DynamicFilterAdaptedProps> = ({
  onFilterChange
}) => {
  const [filtros, setFiltros] = useState<FiltrosTab>({
    busqueda: '',
    gerencia: '',
    departamento: '',
    fechaInicio: '',
    fechaFin: '',
    estados: ''
  })

  const [isDropdownOpen, setIsDropdownOpen] = useState({
    gerencia: false,
    departamento: false,
    estados: false
  })

  // Obtener departamentos filtrados por gerencia
  const getDepartamentosOptions = React.useMemo(() => {
    if (!filtros.gerencia) return []
    return mockDepartamentos.filter(dep => dep.gerenciaId === filtros.gerencia)
  }, [filtros.gerencia])

  // Manejadores de eventos
  const handleFilterChange = useCallback((key: keyof FiltrosTab, value: string) => {
    const newFiltros = { ...filtros, [key]: value }
    
    // Resetear departamento si cambia la gerencia
    if (key === 'gerencia') {
      newFiltros.departamento = ''
    }
    
    setFiltros(newFiltros)
    onFilterChange(newFiltros)
  }, [filtros, onFilterChange])

  const resetFilters = useCallback(() => {
    const newFiltros: FiltrosTab = {
      busqueda: '',
      gerencia: '',
      departamento: '',
      fechaInicio: '',
      fechaFin: '',
      estados: ''
    }
    setFiltros(newFiltros)
    onFilterChange(newFiltros)
  }, [onFilterChange])

  const toggleDropdown = useCallback((key: keyof typeof isDropdownOpen) => {
    setIsDropdownOpen(prev => ({ ...prev, [key]: !prev[key] }))
  }, [])

  return (
    <div className="bg-gray-100 dark:bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-300 dark:border-gray-700 rounded-xl p-5">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
          🔍 Filtros Dinámicos
        </h3>
        <button
          onClick={resetFilters}
          className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 dark:text-slate-500 hover:text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 rounded-md transition-colors"
        >
          <X size={14} />
          Limpiar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Búsqueda libre */}
        <div className="relative">
          <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
            Búsqueda
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500" size={14} />
            <input
              type="text"
              value={filtros.busqueda || ''}
              onChange={(e) => handleFilterChange('busqueda', e.target.value)}
              placeholder="Buscar empleado..."
              className="w-full pl-10 pr-3 py-2 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400"
            />
          </div>
        </div>

        {/* Selector de Gerencia */}
        <div className="relative">
          <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
            Gerencia
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('gerencia')}
              className="w-full px-3 py-2 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md text-left flex items-center justify-between hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-800 dark:text-gray-200"
            >
              <span className={filtros.gerencia ? 'text-gray-800 dark:text-gray-200' : 'text-slate-400 dark:text-slate-500'}>
                {filtros.gerencia ? mockGerencias.find(g => g.id === filtros.gerencia)?.name : 'Seleccionar gerencia'}
              </span>
              <ChevronDown size={14} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.gerencia && (
              <div className="absolute z-10 w-full mt-1 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                <button
                  onClick={() => {
                    handleFilterChange('gerencia', '')
                    toggleDropdown('gerencia')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                >
                  Todas
                </button>
                {mockGerencias.map(gerencia => (
                  <button
                    key={gerencia.id}
                    onClick={() => {
                      handleFilterChange('gerencia', gerencia.id)
                      toggleDropdown('gerencia')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                  >
                    {gerencia.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selector de Departamento */}
        <div className="relative">
          <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
            Departamento
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('departamento')}
              disabled={!filtros.gerencia}
              className="w-full px-3 py-2 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md text-left flex items-center justify-between hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-800 dark:text-gray-200 disabled:bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 disabled:cursor-not-allowed"
            >
              <span className={filtros.departamento ? 'text-gray-800 dark:text-gray-200' : 'text-slate-400 dark:text-slate-500'}>
                {filtros.departamento ? getDepartamentosOptions.find(d => d.id === filtros.departamento)?.name : 'Seleccionar departamento'}
              </span>
              <ChevronDown size={14} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.departamento && filtros.gerencia && (
              <div className="absolute z-10 w-full mt-1 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                <button
                  onClick={() => {
                    handleFilterChange('departamento', '')
                    toggleDropdown('departamento')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                >
                  Todos
                </button>
                {getDepartamentosOptions.map(departamento => (
                  <button
                    key={departamento.id}
                    onClick={() => {
                      handleFilterChange('departamento', departamento.id)
                      toggleDropdown('departamento')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                  >
                    {departamento.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selector de Estados */}
        <div className="relative">
          <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
            Estados
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('estados')}
              className="w-full px-3 py-2 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md text-left flex items-center justify-between hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-800 dark:text-gray-200"
            >
              <span className={filtros.estados ? 'text-gray-800 dark:text-gray-200' : 'text-slate-400 dark:text-slate-500'}>
                {filtros.estados || 'Seleccionar estados'}
              </span>
              <ChevronDown size={14} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.estados && (
              <div className="absolute z-10 w-full mt-1 bg-gray-100 dark:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                <button
                  onClick={() => {
                    handleFilterChange('estados', '')
                    toggleDropdown('estados')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                >
                  Todos
                </button>
                <button
                  onClick={() => {
                    handleFilterChange('estados', 'Normal')
                    toggleDropdown('estados')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                >
                  Normal
                </button>
                <button
                  onClick={() => {
                    handleFilterChange('estados', 'Tarde')
                    toggleDropdown('estados')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                >
                  Tardanza
                </button>
                <button
                  onClick={() => {
                    handleFilterChange('estados', 'Ausente')
                    toggleDropdown('estados')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200"
                >
                  Ausente
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Rango de Fechas */}
        <div className="col-span-1">
          <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-1">
            Rango de Fechas
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              value={filtros.fechaInicio || ''}
              onChange={(e) => handleFilterChange('fechaInicio', e.target.value)}
              className="flex-1 px-3 py-2 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-800 dark:text-gray-200"
            />
            <span className="self-center text-slate-400 dark:text-slate-500 text-xs">-</span>
            <input
              type="date"
              value={filtros.fechaFin || ''}
              onChange={(e) => handleFilterChange('fechaFin', e.target.value)}
              className="flex-1 px-3 py-2 bg-gray-200 dark:bg-gray-200/50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-800 dark:text-gray-200"
            />
          </div>
        </div>
      </div>

      {/* Resumen de filtros activos */}
      <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200 dark:border-gray-300 dark:border-gray-700">
        {Object.entries(filtros).filter(([key, value]) => value).map(([key, value]) => (
          <span
            key={key}
            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-900/40 text-blue-500 dark:text-blue-200 text-xs rounded-md border border-blue-700"
          >
            {key}: {value}
            <button
              onClick={() => handleFilterChange(key as keyof FiltrosTab, '')}
              className="hover:text-blue-700 dark:text-blue-300"
            >
              <X size={10} />
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

export default DynamicFilterAdapted

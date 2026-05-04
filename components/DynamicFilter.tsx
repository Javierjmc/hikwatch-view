'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { Search, X, ChevronDown, Clock, User, AlertTriangle } from 'lucide-react'

// Types para el sistema de filtrado
interface Employee {
  id: string
  name: string
  empresa: string
  gerencia: string
  departamento: string
  estado: 'Normal' | 'Ausente' | 'Tardanza'
  horasTrabajadas: number
  nivelTardanza: 'Leve' | 'Moderado' | 'Severo' | 'Crítico' | null
}

interface FilterState {
  search: string
  estado: string
  horasMin: string
  horasMax: string
  nivelTardanza: string
  empresa: string
  gerencia: string
  departamento: string
}

interface HierarchicalData {
  empresas: Array<{
    id: string
    name: string
    gerencias: Array<{
      id: string
      name: string
      departamentos: Array<{
        id: string
        name: string
      }>
    }>
  }>
}

// Datos de ejemplo para la jerarquía
const mockHierarchicalData: HierarchicalData = {
  empresas: [
    {
      id: 'emp1',
      name: 'Corporación Principal',
      gerencias: [
        {
          id: 'ger1',
          name: 'Gerencia de Tecnología',
          departamentos: [
            { id: 'dep1', name: 'Desarrollo' },
            { id: 'dep2', name: 'Infraestructura' },
            { id: 'dep3', name: 'QA' }
          ]
        },
        {
          id: 'ger2',
          name: 'Gerencia de Recursos Humanos',
          departamentos: [
            { id: 'dep4', name: 'Contratación' },
            { id: 'dep5', name: 'Capacitación' }
          ]
        }
      ]
    },
    {
      id: 'emp2',
      name: 'Filial Regional',
      gerencias: [
        {
          id: 'ger3',
          name: 'Gerencia de Operaciones',
          departamentos: [
            { id: 'dep6', name: 'Logística' },
            { id: 'dep7', name: 'Producción' }
          ]
        }
      ]
    }
  ]
}

interface DynamicFilterProps {
  data: Employee[]
  hierarchicalData: HierarchicalData
  onFilterChange: (filteredData: Employee[]) => void
}

export const DynamicFilter: React.FC<DynamicFilterProps> = ({
  data,
  hierarchicalData,
  onFilterChange
}) => {
  console.log('DynamicFilter rendering with data:', data.length)
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    estado: '',
    horasMin: '',
    horasMax: '',
    nivelTardanza: '',
    empresa: '',
    gerencia: '',
    departamento: ''
  })

  const [isDropdownOpen, setIsDropdownOpen] = useState({
    empresa: false,
    gerencia: false,
    departamento: false,
    estado: false,
    nivelTardanza: false
  })

  // Obtener opciones dependientes para la jerarquía en cascada
  const getGerenciasOptions = useMemo(() => {
    if (!filters.empresa) return []
    const empresa = hierarchicalData.empresas.find(emp => emp.id === filters.empresa)
    return empresa?.gerencias || []
  }, [filters.empresa, hierarchicalData])

  const getDepartamentosOptions = useMemo(() => {
    if (!filters.empresa || !filters.gerencia) return []
    const empresa = hierarchicalData.empresas.find(emp => emp.id === filters.empresa)
    const gerencia = empresa?.gerencias.find(ger => ger.id === filters.gerencia)
    return gerencia?.departamentos || []
  }, [filters.empresa, filters.gerencia, hierarchicalData])

  // Función de filtrado combinada y optimizada
  const filteredData = useMemo(() => {
    return data.filter(employee => {
      // Búsqueda libre (Nombre o ID)
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        const matchName = employee.name.toLowerCase().includes(searchLower)
        const matchId = employee.id.toLowerCase().includes(searchLower)
        if (!matchName && !matchId) return false
      }

      // Estado
      if (filters.estado && employee.estado !== filters.estado) return false

      // Rango de Horas Trabajadas
      if (filters.horasMin || filters.horasMax) {
        const horasMin = filters.horasMin ? parseFloat(filters.horasMin) : 0
        const horasMax = filters.horasMax ? parseFloat(filters.horasMax) : Infinity
        
        if (employee.horasTrabajadas < horasMin || employee.horasTrabajadas > horasMax) {
          return false
        }
      }

      // Nivel de Tardanza
      if (filters.nivelTardanza && employee.nivelTardanza !== filters.nivelTardanza) return false

      // Jerarquía en cascada
      if (filters.empresa && employee.empresa !== filters.empresa) return false
      if (filters.gerencia && employee.gerencia !== filters.gerencia) return false
      if (filters.departamento && employee.departamento !== filters.departamento) return false

      return true
    })
  }, [data, filters])

  // Notificar al componente padre cuando los datos filtrados cambian
  React.useEffect(() => {
    onFilterChange(filteredData)
  }, [filteredData, onFilterChange])

  // Manejadores de eventos
  const handleFilterChange = useCallback((key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    
    // Resetear dependencias en cascada
    if (key === 'empresa') {
      setFilters(prev => ({ ...prev, empresa: value, gerencia: '', departamento: '' }))
    } else if (key === 'gerencia') {
      setFilters(prev => ({ ...prev, gerencia: value, departamento: '' }))
    }
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      estado: '',
      horasMin: '',
      horasMax: '',
      nivelTardanza: '',
      empresa: '',
      gerencia: '',
      departamento: ''
    })
  }, [])

  const toggleDropdown = useCallback((key: keyof typeof isDropdownOpen) => {
    setIsDropdownOpen(prev => ({ ...prev, [key]: !prev[key] }))
  }, [])

  return (
    <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4 space-y-4">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-700 dark:text-white">Filtros Dinámicos</h3>
        <button
          onClick={resetFilters}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-white hover:bg-slate-100 dark:bg-slate-800/30 rounded-md transition-colors"
        >
          <X size={16} />
          Limpiar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Búsqueda libre */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Búsqueda (Nombre o ID)
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Buscar..."
              className="w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
        </div>

        {/* Selector de Estado */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Estado
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('estado')}
              className="w-full px-3 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md bg-white dark:bg-slate-900/80 text-left flex items-center justify-between hover:bg-slate-100 dark:bg-slate-800/30 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <span className={filters.estado ? 'text-slate-700 dark:text-white' : 'text-slate-400 dark:text-slate-500'}>
                {filters.estado || 'Seleccionar estado'}
              </span>
              <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.estado && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-700/50 rounded-md shadow-lg">
                {['', 'Normal', 'Ausente', 'Tardanza'].map(estado => (
                  <button
                    key={estado}
                    onClick={() => {
                      handleFilterChange('estado', estado)
                      toggleDropdown('estado')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:bg-slate-800/30 text-sm"
                  >
                    {estado || 'Todos'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Rango de Horas Trabajadas */}
        <div className="col-span-1">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Horas Trabajadas
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Clock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500" size={14} />
              <input
                type="number"
                value={filters.horasMin}
                onChange={(e) => handleFilterChange('horasMin', e.target.value)}
                placeholder="Mín"
                className="w-full pl-8 pr-2 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            <span className="self-center text-slate-400 dark:text-slate-500">-</span>
            <div className="relative flex-1">
              <Clock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500" size={14} />
              <input
                type="number"
                value={filters.horasMax}
                onChange={(e) => handleFilterChange('horasMax', e.target.value)}
                placeholder="Máx"
                className="w-full pl-8 pr-2 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Nivel de Tardanza */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Nivel de Tardanza
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('nivelTardanza')}
              className="w-full px-3 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md bg-white dark:bg-slate-900/80 text-left flex items-center justify-between hover:bg-slate-100 dark:bg-slate-800/30 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <span className={filters.nivelTardanza ? 'text-slate-700 dark:text-white' : 'text-slate-400 dark:text-slate-500'}>
                {filters.nivelTardanza || 'Seleccionar nivel'}
              </span>
              <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.nivelTardanza && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-700/50 rounded-md shadow-lg">
                {['', 'Leve', 'Moderado', 'Severo', 'Crítico'].map(nivel => (
                  <button
                    key={nivel}
                    onClick={() => {
                      handleFilterChange('nivelTardanza', nivel)
                      toggleDropdown('nivelTardanza')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:bg-slate-800/30 text-sm"
                  >
                    {nivel || 'Todos'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Jerarquía en Cascada */}
        {/* Empresa */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Empresa
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('empresa')}
              className="w-full px-3 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md bg-white dark:bg-slate-900/80 text-left flex items-center justify-between hover:bg-slate-100 dark:bg-slate-800/30 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <span className={filters.empresa ? 'text-slate-700 dark:text-white' : 'text-slate-400 dark:text-slate-500'}>
                {filters.empresa ? hierarchicalData.empresas.find(emp => emp.id === filters.empresa)?.name : 'Seleccionar empresa'}
              </span>
              <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.empresa && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-700/50 rounded-md shadow-lg max-h-48 overflow-y-auto">
                {hierarchicalData.empresas.map(empresa => (
                  <button
                    key={empresa.id}
                    onClick={() => {
                      handleFilterChange('empresa', empresa.id)
                      toggleDropdown('empresa')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:bg-slate-800/30 text-sm"
                  >
                    {empresa.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Gerencia */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Gerencia
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('gerencia')}
              disabled={!filters.empresa}
              className="w-full px-3 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md bg-white dark:bg-slate-900/80 text-left flex items-center justify-between hover:bg-slate-100 dark:bg-slate-800/30 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:bg-slate-100 dark:bg-slate-800/30 disabled:cursor-not-allowed"
            >
              <span className={filters.gerencia ? 'text-slate-700 dark:text-white' : 'text-slate-400 dark:text-slate-500'}>
                {filters.gerencia ? getGerenciasOptions.find(ger => ger.id === filters.gerencia)?.name : 'Seleccionar gerencia'}
              </span>
              <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.gerencia && filters.empresa && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-700/50 rounded-md shadow-lg max-h-48 overflow-y-auto">
                {getGerenciasOptions.map(gerencia => (
                  <button
                    key={gerencia.id}
                    onClick={() => {
                      handleFilterChange('gerencia', gerencia.id)
                      toggleDropdown('gerencia')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:bg-slate-800/30 text-sm"
                  >
                    {gerencia.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Departamento */}
        <div className="relative">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            Departamento
          </label>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('departamento')}
              disabled={!filters.gerencia}
              className="w-full px-3 py-2 border border-gray-200 dark:border-slate-700/50 rounded-md bg-white dark:bg-slate-900/80 text-left flex items-center justify-between hover:bg-slate-100 dark:bg-slate-800/30 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm disabled:bg-slate-100 dark:bg-slate-800/30 disabled:cursor-not-allowed"
            >
              <span className={filters.departamento ? 'text-slate-700 dark:text-white' : 'text-slate-400 dark:text-slate-500'}>
                {filters.departamento ? getDepartamentosOptions.find(dep => dep.id === filters.departamento)?.name : 'Seleccionar departamento'}
              </span>
              <ChevronDown size={16} className="text-slate-400 dark:text-slate-500" />
            </button>
            {isDropdownOpen.departamento && filters.gerencia && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900/80 border border-gray-200 dark:border-slate-700/50 rounded-md shadow-lg max-h-48 overflow-y-auto">
                {getDepartamentosOptions.map(departamento => (
                  <button
                    key={departamento.id}
                    onClick={() => {
                      handleFilterChange('departamento', departamento.id)
                      toggleDropdown('departamento')
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:bg-slate-800/30 text-sm"
                  >
                    {departamento.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resumen de filtros activos */}
      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200 dark:border-slate-700/50">
        {Object.entries(filters).filter(([key, value]) => value).map(([key, value]) => (
          <span
            key={key}
            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md"
          >
            {key}: {value}
            <button
              onClick={() => handleFilterChange(key as keyof FilterState, '')}
              className="hover:text-blue-600"
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

export default DynamicFilter

'use client'

import React, { useState, useMemo } from 'react'
import DynamicFilter from './DynamicFilter'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { User, Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

// Tipos de datos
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

// Datos de ejemplo para empleados
const mockEmployees: Employee[] = [
  { id: 'EMP001', name: 'Juan Pérez', empresa: 'emp1', gerencia: 'ger1', departamento: 'dep1', estado: 'Normal', horasTrabajadas: 8.5, nivelTardanza: null },
  { id: 'EMP002', name: 'María García', empresa: 'emp1', gerencia: 'ger1', departamento: 'dep2', estado: 'Tardanza', horasTrabajadas: 7.0, nivelTardanza: 'Leve' },
  { id: 'EMP003', name: 'Carlos López', empresa: 'emp1', gerencia: 'ger2', departamento: 'dep4', estado: 'Ausente', horasTrabajadas: 0, nivelTardanza: null },
  { id: 'EMP004', name: 'Ana Martínez', empresa: 'emp2', gerencia: 'ger3', departamento: 'dep6', estado: 'Tardanza', horasTrabajadas: 6.0, nivelTardanza: 'Severo' },
  { id: 'EMP005', name: 'Pedro Rodríguez', empresa: 'emp1', gerencia: 'ger1', departamento: 'dep3', estado: 'Normal', horasTrabajadas: 8.0, nivelTardanza: null },
  { id: 'EMP006', name: 'Laura Sánchez', empresa: 'emp2', gerencia: 'ger3', departamento: 'dep7', estado: 'Tardanza', horasTrabajadas: 5.5, nivelTardanza: 'Moderado' },
  { id: 'EMP007', name: 'Diego Fernández', empresa: 'emp1', gerencia: 'ger2', departamento: 'dep5', estado: 'Normal', horasTrabajadas: 9.0, nivelTardanza: null },
  { id: 'EMP008', name: 'Sofía Torres', empresa: 'emp1', gerencia: 'ger1', departamento: 'dep1', estado: 'Tardanza', horasTrabajadas: 4.0, nivelTardanza: 'Crítico' },
]

// Datos jerárquicos de ejemplo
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

// Colores para los gráficos
const COLORS = {
  Normal: '#10b981',
  Ausente: '#ef4444',
  Tardanza: '#f59e0b',
  Leve: '#fbbf24',
  Moderado: '#fb923c',
  Severo: '#f87171',
  Crítico: '#dc2626'
}

export const HRDashboard: React.FC = () => {
  console.log('HRDashboard component rendering')
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>(mockEmployees)
  
  React.useEffect(() => {
    console.log('HRDashboard mounted with employees:', mockEmployees.length)
  }, [])

  // Calcular estadísticas basadas en los datos filtrados
  const statistics = useMemo(() => {
    const total = filteredEmployees.length
    const normal = filteredEmployees.filter(emp => emp.estado === 'Normal').length
    const ausente = filteredEmployees.filter(emp => emp.estado === 'Ausente').length
    const tardanza = filteredEmployees.filter(emp => emp.estado === 'Tardanza').length
    const avgHoras = filteredEmployees.reduce((sum, emp) => sum + emp.horasTrabajadas, 0) / total || 0

    return {
      total,
      normal,
      ausente,
      tardanza,
      avgHoras: avgHoras.toFixed(1),
      normalPercentage: ((normal / total) * 100).toFixed(1),
      ausentePercentage: ((ausente / total) * 100).toFixed(1),
      tardanzaPercentage: ((tardanza / total) * 100).toFixed(1)
    }
  }, [filteredEmployees])

  // Datos para gráfico de estados
  const estadoChartData = useMemo(() => [
    { name: 'Normal', value: statistics.normal, color: COLORS.Normal },
    { name: 'Ausente', value: statistics.ausente, color: COLORS.Ausente },
    { name: 'Tardanza', value: statistics.tardanza, color: COLORS.Tardanza }
  ], [statistics])

  // Datos para gráfico de niveles de tardanza
  const tardanzaChartData = useMemo(() => {
    const tardanzas = filteredEmployees.filter(emp => emp.nivelTardanza)
    const levels = ['Leve', 'Moderado', 'Severo', 'Crítico']
    return levels.map(level => ({
      name: level,
      value: tardanzas.filter(emp => emp.nivelTardanza === level).length,
      color: COLORS[level as keyof typeof COLORS]
    }))
  }, [filteredEmployees])

  // Datos para gráfico de horas por departamento
  const horasPorDeptoChartData = useMemo(() => {
    const deptoHours: { [key: string]: number } = {}
    filteredEmployees.forEach(emp => {
      const empresa = mockHierarchicalData.empresas.find(e => e.id === emp.empresa)
      const gerencia = empresa?.gerencias.find(g => g.id === emp.gerencia)
      const deptoName = gerencia?.departamentos.find(d => d.id === emp.departamento)?.name || 'Desconocido'
      
      deptoHours[deptoName] = (deptoHours[deptoName] || 0) + emp.horasTrabajadas
    })

    return Object.entries(deptoHours).map(([name, value]) => ({
      name,
      value: parseFloat((value / Object.values(deptoHours).reduce((a, b) => a + b, 0) * 100).toFixed(1))
    }))
  }, [filteredEmployees])

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-800/30 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Título */}
        <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-6">
          <h1 className="text-2xl font-bold text-slate-700 dark:text-white">Dashboard de Gestión de RRHH</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Sistema de Filtrado Dinámico y Análisis de Personal</p>
        </div>

        {/* Sistema de Filtrado */}
        <DynamicFilter
          data={mockEmployees}
          hierarchicalData={mockHierarchicalData}
          onFilterChange={setFilteredEmployees}
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total Empleados</p>
                <p className="text-2xl font-bold text-slate-700 dark:text-white">{statistics.total}</p>
              </div>
              <User className="text-blue-500" size={24} />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Promedio Horas</p>
                <p className="text-2xl font-bold text-slate-700 dark:text-white">{statistics.avgHoras}h</p>
              </div>
              <Clock className="text-green-500" size={24} />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Asistencia</p>
                <p className="text-2xl font-bold text-green-600">{statistics.normalPercentage}%</p>
              </div>
              <CheckCircle className="text-green-500" size={24} />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Incidencias</p>
                <p className="text-2xl font-bold text-red-600">{statistics.ausentePercentage}%</p>
              </div>
              <XCircle className="text-red-500" size={24} />
            </div>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Gráfico de Estados */}
          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-white mb-4">Distribución de Estados</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <PieChart>
                  <Pie
                    data={estadoChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {estadoChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico de Niveles de Tardanza */}
          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-white mb-4">Niveles de Tardanza</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <BarChart data={tardanzaChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico de Horas por Departamento */}
          <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-white mb-4">Horas por Departamento (%)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <BarChart data={horasPorDeptoChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tabla de Empleados Filtrados */}
        <div className="bg-white dark:bg-slate-900/80 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700/50 p-4">
          <h3 className="text-lg font-semibold text-slate-700 dark:text-white mb-4">
            Empleados Filtrados ({filteredEmployees.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-slate-100 dark:bg-slate-800/30">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Empresa</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Gerencia</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Departamento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Horas</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tardanza</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-900/80 divide-y divide-gray-200">
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-slate-100 dark:bg-slate-800/30">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700 dark:text-white">
                      {employee.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-white">
                      {employee.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 dark:text-slate-500">
                      {mockHierarchicalData.empresas.find(emp => emp.id === employee.empresa)?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 dark:text-slate-500">
                      {mockHierarchicalData.empresas
                        .find(emp => emp.id === employee.empresa)
                        ?.gerencias.find(ger => ger.id === employee.gerencia)?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 dark:text-slate-500">
                      {mockHierarchicalData.empresas
                        .find(emp => emp.id === employee.empresa)
                        ?.gerencias.find(ger => ger.id === employee.gerencia)
                        ?.departamentos.find(dep => dep.id === employee.departamento)?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        employee.estado === 'Normal' ? 'bg-green-100 text-green-800' :
                        employee.estado === 'Ausente' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {employee.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-white">
                      {employee.horasTrabajadas}h
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {employee.nivelTardanza ? (
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          employee.nivelTardanza === 'Leve' ? 'bg-yellow-100 text-yellow-800' :
                          employee.nivelTardanza === 'Moderado' ? 'bg-orange-100 text-orange-800' :
                          employee.nivelTardanza === 'Severo' ? 'bg-red-100 text-red-800' :
                          'bg-red-200 text-red-900'
                        }`}>
                          {employee.nivelTardanza}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 text-xs">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HRDashboard

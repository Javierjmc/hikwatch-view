"use client";

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HorasTrabajadas } from '../../../types/index';

interface Top10HorasData {
  empleado: string;
  departamento: string;
  horas: number;
}

const Top10HorasChart: React.FC = () => {
  const [data, setData] = useState<Top10HorasData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Datos de muestra basados en la referencia HTML
        const mockData: HorasTrabajadas[] = [
          {
            employee: {
              id: "001",
              name: "JHANNEYSI BORGES",
              organization: "All Departments>MOVISTAR"
            },
            totalHoras: 9.25, // 555 minutos / 60
            entrada: "07:22",
            salida: "16:37",
            tardanza: 0,
            horasAusente: 0
          },
          {
            employee: {
              id: "002",
              name: "YULIANIS ESCALONA",
              organization: "All Departments>MOVISTAR"
            },
            totalHoras: 9.08, // 545 minutos / 60
            entrada: "07:19",
            salida: "16:32",
            tardanza: 0,
            horasAusente: 0
          },
          {
            employee: {
              id: "003",
              name: "JHON BARRERA",
              organization: "All Departments>MOVISTAR"
            },
            totalHoras: 8.77, // 526 minutos / 60
            entrada: "07:50",
            salida: "16:36",
            tardanza: 30,
            horasAusente: 0
          },
          {
            employee: {
              id: "004",
              name: "YILMAR GUILLEN",
              organization: "All Departments>MOVISTAR"
            },
            totalHoras: 8.67, // 520 minutos / 60
            entrada: "08:05",
            salida: "16:45",
            tardanza: 35,
            horasAusente: 0
          },
          {
            employee: {
              id: "005",
              name: "WISLEIDY HUIZI",
              organization: "All Departments>MOVISTAR"
            },
            totalHoras: 8.0, // 480 minutos / 60
            entrada: "07:33",
            salida: "16:33",
            tardanza: 0,
            horasAusente: 0
          },
          {
            employee: {
              id: "006",
              name: "JUAN PEREZ",
              organization: "All Departments>TECNOLOGIA"
            },
            totalHoras: 7.8, // 468 minutos / 60
            entrada: "08:15",
            salida: "16:30",
            tardanza: 45,
            horasAusente: 0
          },
          {
            employee: {
              id: "007",
              name: "ANA MARTINEZ",
              organization: "All Departments>TECNOLOGIA"
            },
            totalHoras: 7.5, // 450 minutos / 60
            entrada: "08:30",
            salida: "16:00",
            tardanza: 60,
            horasAusente: 0
          },
          {
            employee: {
              id: "008",
              name: "PATRICIA DIAZ",
              organization: "All Departments>TECNOLOGIA"
            },
            totalHoras: 7.2, // 432 minutos / 60
            entrada: "08:45",
            salida: "16:15",
            tardanza: 75,
            horasAusente: 0
          },
          {
            employee: {
              id: "009",
              name: "ROBERTO MORALES",
              organization: "All Departments>OPERACIONES"
            },
            totalHoras: 6.8, // 408 minutos / 60
            entrada: "09:00",
            salida: "16:20",
            tardanza: 90,
            horasAusente: 0
          },
          {
            employee: {
              id: "010",
              name: "LAURA FERNANDEZ",
              organization: "All Departments>TECNOLOGIA"
            },
            totalHoras: 6.5, // 390 minutos / 60
            entrada: "09:15",
            salida: "16:00",
            tardanza: 105,
            horasAusente: 0
          }
        ];

        // Convertir datos al formato del gráfico
        const chartData: Top10HorasData[] = mockData
          .sort((a, b) => b.totalHoras - a.totalHoras)
          .slice(0, 10)
          .map(item => ({
            empleado: item.employee.name.split(' ').slice(0, 2).join(' '),
            departamento: item.employee.organization.split('>')[1] || 'Sin asignar',
            horas: Math.round(item.totalHoras * 10) / 10 // Redondear a 1 decimal
          }));

        console.log('Top10HorasChart - Datos procesados:', chartData);
        setData(chartData);
      } catch (error) {
        console.error('Error fetching top horas data:', error);
        // Datos de fallback
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-full min-h-[256px] flex items-center justify-center">
        <div className="text-slate-400 dark:text-slate-500">Cargando datos...</div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full h-full min-h-[256px] flex items-center justify-center">
        <div className="text-slate-400 dark:text-slate-500">No hay datos disponibles</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[256px]">
      <div className="text-xs text-slate-400 dark:text-slate-500 mb-2">Datos: {data.length} registros</div>
      <ResponsiveContainer width="100%" height={300} minWidth={300} minHeight={200}>
        <BarChart 
          data={data} 
          margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="empleado"
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 10 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: "#1F2937",
              border: "1px solid #374151",
              borderRadius: "8px",
              color: "#F3F4F6"
            }}
            formatter={(value: any, name?: any) => {
              if (name === 'horas') return [`${value} hrs`, "Total"];
              return [value, name || ''];
            }}
            labelFormatter={(label: any, payload: any) => {
              const data = payload?.[0];
              return `${label} - ${data?.departamento || ''}`;
            }}
          />
          <Bar 
            dataKey="horas" 
            fill="#8B5CF6"
            radius={[0, 8, 8, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Top10HorasChart;

"use client";

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { hikCentralService } from '../../../services/hikcentral';
import { LlegadaTardia } from '../../../types/index';

interface TopTardanzaData {
  empleado: string;
  departamento: string;
  tardanza: string;
  minutos: number;
}

const TopTardanzasChart: React.FC = () => {
  const [data, setData] = useState<TopTardanzaData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Datos de muestra basados en la referencia HTML
        const mockData = [
          { name: "ARIANNY YANEZ", organization: "All Departments>MOVISTAR", tardanzaMin: 195 },
          { name: "ANDREINA CASTRO", organization: "All Departments>MOVISTAR", tardanzaMin: 120 },
          { name: "ANARELKYS GUSMAN", organization: "All Departments>MOVISTAR", tardanzaMin: 75 },
          { name: "YILMAR GUILLEN", organization: "All Departments>MOVISTAR", tardanzaMin: 35 },
          { name: "JHON BARRERA", organization: "All Departments>MOVISTAR", tardanzaMin: 30 },
          { name: "CARLOS RODRIGUEZ", organization: "All Departments>OPERACIONES", tardanzaMin: 25 },
          { name: "MARIA GARCIA", organization: "All Departments>RRHH", tardanzaMin: 22 },
          { name: "LUIS SANCHEZ", organization: "All Departments>MANTENIMIENTO", tardanzaMin: 20 },
          { name: "MIGUEL ANGEL", organization: "All Departments>MANTENIMIENTO", tardanzaMin: 18 },
          { name: "LAURA FERNANDEZ", organization: "All Departments>TECNOLOGIA", tardanzaMin: 15 }
        ];

        // Convertir datos al formato del gráfico
        const chartData: TopTardanzaData[] = mockData
          .filter(item => item.tardanzaMin > 0)
          .sort((a, b) => b.tardanzaMin - a.tardanzaMin)
          .slice(0, 10)
          .map(item => ({
            empleado: item.name.split(' ').slice(0, 2).join(' '),
            departamento: item.organization.split('>')[1] || 'Sin asignar',
            tardanza: `${Math.floor(item.tardanzaMin / 60)}:${(item.tardanzaMin % 60).toString().padStart(2, '0')}`,
            minutos: item.tardanzaMin
          }));

        console.log('TopTardanzasChart - Datos procesados:', chartData);
        setData(chartData);
      } catch (error) {
        console.error('Error fetching top tardanzas data:', error);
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
              if (name === 'minutos') return [`${value} min`, "Tardanza"];
              return [value, name || ''];
            }}
            labelFormatter={(label: any, payload: any) => {
              const data = payload?.[0];
              return `${label} - ${data?.departamento || ''}`;
            }}
          />
          <Bar 
            dataKey="minutos" 
            fill="#F59E0B"
            radius={[0, 8, 8, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopTardanzasChart;

"use client";

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AsistenciaGerenciaData {
  gerencia: string;
  presentes: number;
  ausentes: number;
  total: number;
}

const AsistenciaGerenciaChart: React.FC = () => {
  const data: AsistenciaGerenciaData[] = [
    { gerencia: 'Tecnología', presentes: 198, ausentes: 47, total: 245 },
    { gerencia: 'Operaciones', presentes: 678, ausentes: 214, total: 892 },
    { gerencia: 'RRHH', presentes: 15, ausentes: 3, total: 18 },
    { gerencia: 'Mantenimiento', presentes: 124, ausentes: 32, total: 156 },
    { gerencia: 'Logística', presentes: 189, ausentes: 45, total: 234 },
    { gerencia: 'Administración', presentes: 156, ausentes: 27, total: 183 }
  ];

  return (
    <div className="w-full h-full min-h-[256px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="gerencia" 
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: "#1F2937",
              border: "1px solid #374151",
              borderRadius: "8px",
              color: "#F3F4F6"
            }}
          />
          <Bar 
            dataKey="presentes" 
            stackId="a"
            fill="#10B981"
            radius={[0, 0, 0, 0]}
          />
          <Bar 
            dataKey="ausentes" 
            stackId="a"
            fill="#EF4444"
            radius={[0, 0, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AsistenciaGerenciaChart;

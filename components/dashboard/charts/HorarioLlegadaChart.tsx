"use client";

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface HorarioLlegadaData {
  hora: string;
  cantidad: number;
}

const HorarioLlegadaChart: React.FC = () => {
  const data: HorarioLlegadaData[] = [
    { hora: '6:00', cantidad: 12 },
    { hora: '6:30', cantidad: 28 },
    { hora: '7:00', cantidad: 45 },
    { hora: '7:30', cantidad: 89 },
    { hora: '8:00', cantidad: 156 },
    { hora: '8:30', cantidad: 32 },
    { hora: '9:00', cantidad: 18 },
    { hora: '9:30', cantidad: 8 },
    { hora: '10:00', cantidad: 5 }
  ];

  return (
    <div className="w-full h-full min-h-[256px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="hora" 
            stroke="#9CA3AF"
            tick={{ fill: "#9CA3AF", fontSize: 12 }}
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
            formatter={(value: any) => [`${value} empleados`, "Llegadas"]}
          />
          <Bar 
            dataKey="cantidad" 
            fill="#3B82F6"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HorarioLlegadaChart;

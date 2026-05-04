"use client";

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AsistenciaTrendData {
  date: string;
  presentes: number;
  ausentes: number;
  tardanzas: number;
}

const AsistenciaTrendChart: React.FC = () => {
  const data: AsistenciaTrendData[] = [
    { date: 'Lun', presentes: 145, ausentes: 45, tardanzas: 8 },
    { date: 'Mar', presentes: 152, ausentes: 38, tardanzas: 5 },
    { date: 'Mié', presentes: 148, ausentes: 42, tardanzas: 7 },
    { date: 'Jue', presentes: 155, ausentes: 35, tardanzas: 4 },
    { date: 'Vie', presentes: 142, ausentes: 48, tardanzas: 9 },
    { date: 'Sáb', presentes: 89, ausentes: 31, tardanzas: 3 },
    { date: 'Dom', presentes: 45, ausentes: 18, tardanzas: 2 },
  ];

  return (
    <div className="w-full h-full min-h-[256px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="date" 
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
            labelStyle={{ color: "#9CA3AF" }}
          />
          <Line 
            type="monotone" 
            dataKey="presentes" 
            stroke="#10B981" 
            strokeWidth={2}
            dot={{ fill: "#10B981", r: 4 }}
            name="Presentes"
          />
          <Line 
            type="monotone" 
            dataKey="ausentes" 
            stroke="#EF4444" 
            strokeWidth={2}
            dot={{ fill: "#EF4444", r: 4 }}
            name="Ausentes"
          />
          <Line 
            type="monotone" 
            dataKey="tardanzas" 
            stroke="#F59E0B" 
            strokeWidth={2}
            dot={{ fill: "#F59E0B", r: 4 }}
            name="Tardanzas"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AsistenciaTrendChart;

"use client";

import React, { useEffect, useRef } from 'react';
import { TarjetaTiempo } from '@/types/employee';
import { Chart as ChartJS } from 'chart.js/auto';

interface TarjetaTiempoChartsProps {
  data: TarjetaTiempo[];
}

export const TarjetaTiempoCharts: React.FC<TarjetaTiempoChartsProps> = ({ data }) => {
  const donutChartRef = useRef<HTMLCanvasElement>(null);
  const barChartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (data.length === 0) return;

    // Preparar datos para el gráfico de donut (estado de asistencia)
    const estadoCounts = data.reduce((acc, item) => {
      acc[item.estado] = (acc[item.estado] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const donutData = {
      labels: ['Normal ✅', 'Ausente ❌', 'Tardanza ⏰'],
      datasets: [{
        data: [
          estadoCounts['Normal'] || 0,
          estadoCounts['Ausente'] || 0,
          estadoCounts['Tarde'] || 0
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.9)',  // emerald
          'rgba(239, 68, 68, 0.9)',   // red
          'rgba(245, 158, 11, 0.9)'   // amber
        ],
        borderColor: [
          'rgba(16, 185, 129, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)'
        ],
        borderWidth: 2,
        hoverOffset: 12,
        hoverBackgroundColor: [
          'rgba(16, 185, 129, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)'
        ],
        hoverBorderColor: [
          'rgba(16, 185, 129, 0.2)',
          'rgba(239, 68, 68, 0.2)',
          'rgba(245, 158, 11, 0.2)'
        ]
      }]
    };

    // Preparar datos para el gráfico de barras (distribución de horario de entrada)
    const entradaPorHora: Record<string, number> = {};
    data.forEach(item => {
      if (item.entrada && item.entrada !== '--:--') {
        const hora = item.entrada.substring(0, 2);
        entradaPorHora[hora] = (entradaPorHora[hora] || 0) + 1;
      }
    });

    const horas = Object.keys(entradaPorHora).sort();
    const barData = {
      labels: horas.map(h => `${h}:00`),
      datasets: [{
        label: 'Entradas',
        data: horas.map(h => entradaPorHora[h] || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        borderRadius: 8,
        hoverBackgroundColor: 'rgba(59, 130, 246, 1)',
        hoverBorderColor: 'rgba(59, 130, 246, 0.3)',
        hoverBorderWidth: 3
      }]
    };

    // Configuración común para los gráficos
    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#e2e8f0',
          bodyColor: '#e2e8f0',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          titleFont: {
            size: 12,
            weight: 'bold' as const
          },
          bodyFont: {
            size: 11
          },
          displayColors: true,
          boxPadding: 4
        }
      }
    };

    // Crear gráfico de donut
    if (donutChartRef.current) {
      const ctx = donutChartRef.current.getContext('2d');
      if (ctx) {
        // Limpiar gráfico anterior si existe
        const existingChart = (window as any).donutChart;
        if (existingChart) {
          existingChart.destroy();
        }

        // Crear gráfico de donut
        (window as any).donutChart = new ChartJS(ctx, {
          type: 'doughnut',
          data: donutData,
          options: {
            ...chartOptions,
            cutout: '60%'
          }
        });
      }
    }

    // Crear gráfico de barras
    if (barChartRef.current) {
      const ctx = barChartRef.current.getContext('2d');
      if (ctx) {
        // Limpiar gráfico anterior si existe
        const existingChart = (window as any).barChart;
        if (existingChart) {
          existingChart.destroy();
        }

        // Crear gráfico de barras
        (window as any).barChart = new ChartJS(ctx, {
          type: 'bar',
          data: barData,
          options: {
            ...chartOptions,
            scales: {
              x: {
                grid: {
                  color: 'rgba(255, 255, 255, 0.03)'
                },
                ticks: {
                  color: '#94a3b8',
                  font: {
                    size: 10,
                    weight: 500
                  },
                  padding: 8
                }
              },
              y: {
                grid: {
                  color: 'rgba(255, 255, 255, 0.03)'
                },
                ticks: {
                  color: '#94a3b8',
                  font: {
                    size: 10,
                    weight: 500
                  },
                  stepSize: 1,
                  padding: 8
                },
                beginAtZero: true
              }
            }
          }
        });
      }
    }

    // Cleanup al desmontar
    return () => {
      const donutChart = (window as any).donutChart;
      const barChart = (window as any).barChart;
      if (donutChart) donutChart.destroy();
      if (barChart) barChart.destroy();
    };
  }, [data]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Gráfico de Donut - Estado de Asistencia */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm transition-all duration-300 hover:shadow-3xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center border border-emerald-500/30">
                <span className="text-lg">📊</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Estado de asistencia
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Distribución de presentes
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={donutChartRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>

      {/* Gráfico de Barras - Distribución de Horario de Entrada */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm transition-all duration-300 hover:shadow-3xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center border border-blue-500/30">
                <span className="text-lg">📈</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Distribución de entrada
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Horarios de llegada
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={barChartRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

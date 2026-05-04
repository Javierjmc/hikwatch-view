"use client";

import React, { useEffect, useRef } from 'react';

interface AusenciasChartsProps {
  datos: any[];
}

export const AusenciasCharts: React.FC<AusenciasChartsProps> = ({ datos }) => {
  const chartMotivosRef = useRef<HTMLCanvasElement>(null);
  const chartEstadosRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!chartMotivosRef.current || !chartEstadosRef.current || !datos.length) return;

    const motivosCanvas = chartMotivosRef.current;
    const estadosCanvas = chartEstadosRef.current;

    // Import Chart.js dinámicamente
    import('chart.js').then(({ Chart, registerables }) => {
      Chart.register(...registerables);

      // Destruir gráficos existentes
      Chart.getChart(motivosCanvas)?.destroy();
      Chart.getChart(estadosCanvas)?.destroy();

      // Procesar datos para Motivos de Ausencia
      const motivosCount: Record<string, number> = {};
      datos.forEach(ausencia => {
        const motivo = ausencia.motivo || 'Sin especificar';
        motivosCount[motivo] = (motivosCount[motivo] || 0) + 1;
      });

      const motivosLabels = Object.keys(motivosCount);
      const motivosData = Object.values(motivosCount);

      // Gráfica 1: Motivos de Ausencia
      new Chart(motivosCanvas, {
        type: 'bar',
        data: {
          labels: motivosLabels,
          datasets: [{
            data: motivosData,
            backgroundColor: [
              'rgba(59, 130, 246, 0.7)',  // azul
              'rgba(16, 185, 129, 0.7)',  // verde
              'rgba(245, 158, 11, 0.7)',  // amarillo
              'rgba(239, 68, 68, 0.7)',   // rojo
              'rgba(139, 92, 246, 0.7)',  // morado
              'rgba(236, 72, 153, 0.7)'   // rosa
            ],
            borderColor: [
              'rgb(59, 130, 246)',
              'rgb(16, 185, 129)',
              'rgb(245, 158, 11)',
              'rgb(239, 68, 68)',
              'rgb(139, 92, 246)',
              'rgb(236, 72, 153)'
            ],
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(17, 21, 32, 0.9)',
              titleColor: '#e2e8f0',
              bodyColor: '#94a3b8',
              borderColor: '#1e2740',
              borderWidth: 1
            }
          },
          scales: {
            x: {
              grid: {
                display: false
              },
              ticks: {
                color: '#64748b',
                font: {
                  size: 11
                }
              }
            },
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(30, 39, 64, 0.3)'
              },
              ticks: {
                color: '#64748b',
                font: {
                  size: 11
                }
              }
            }
          }
        }
      });

      // Procesar datos para Estados de Ausencia
      const justificadas = datos.filter(a => a.justificada).length;
      const sinJustificar = datos.filter(a => !a.justificada).length;

      // Gráfica 2: Estados de Ausencia
      new Chart(estadosCanvas, {
        type: 'doughnut',
        data: {
          labels: ['Justificadas', 'Sin Justificar'],
          datasets: [{
            data: [justificadas, sinJustificar],
            backgroundColor: [
              'rgba(16, 185, 129, 0.8)',  // verde
              'rgba(239, 68, 68, 0.8)'    // rojo
            ],
            borderColor: [
              'rgb(16, 185, 129)',
              'rgb(239, 68, 68)'
            ],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#64748b',
                font: {
                  size: 11
                },
                padding: 15
              }
            },
            tooltip: {
              backgroundColor: 'rgba(17, 21, 32, 0.9)',
              titleColor: '#e2e8f0',
              bodyColor: '#94a3b8',
              borderColor: '#1e2740',
              borderWidth: 1,
              callbacks: {
                label: function(context) {
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = ((context.parsed / total) * 100).toFixed(1);
                  return `${context.label}: ${context.parsed} (${percentage}%)`;
                }
              }
            }
          }
        }
      });
    });
  }, [datos]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Gráfica 1: Motivos de Ausencia */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-violet-600/20 flex items-center justify-center border border-purple-500/30">
                <span className="text-lg">📋</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Motivos de Ausencia
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Clasificación por razones
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={chartMotivosRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>

      {/* Gráfica 2: Estados de Ausencia */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-600/20 flex items-center justify-center border border-red-500/30">
                <span className="text-lg">🚨</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Estados de Ausencia
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Justificadas vs Sin justificar
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={chartEstadosRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

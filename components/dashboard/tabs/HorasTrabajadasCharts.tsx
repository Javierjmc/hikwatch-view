"use client";

import React, { useEffect, useRef } from 'react';

interface HorasTrabajadasChartsProps {
  datos: any[];
}

export const HorasTrabajadasCharts: React.FC<HorasTrabajadasChartsProps> = ({ datos }) => {
  const chartDistribucionRef = useRef<HTMLCanvasElement>(null);
  const chartPresenciaRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!chartDistribucionRef.current || !chartPresenciaRef.current || !datos.length) return;

    const distribucionCanvas = chartDistribucionRef.current;
    const presenciaCanvas = chartPresenciaRef.current;

    // Import Chart.js dinámicamente
    import('chart.js').then(({ Chart, registerables }) => {
      Chart.register(...registerables);

      // Destruir gráficos existentes
      Chart.getChart(distribucionCanvas)?.destroy();
      Chart.getChart(presenciaCanvas)?.destroy();

      // Procesar datos para Distribución de Horas
      const distribucionDatos = [0, 0, 0, 0]; // Sin asist, Parcial, Incomp, Completo
      datos.forEach(empleado => {
        const totalMinutos = convertirHorasAMinutos(empleado.total);
        if (totalMinutos === 0) distribucionDatos[0]++;
        else if (totalMinutos < 360) distribucionDatos[1]++; // < 6h
        else if (totalMinutos < 480) distribucionDatos[2]++; // 6-8h
        else distribucionDatos[3]++; // 8h+
      });

      // Gráfica 1: Distribución de Horas
      new Chart(distribucionCanvas, {
        type: 'bar',
        data: {
          labels: ['Sin asist. (0h)', 'Parcial (1-6h)', 'Incomp. (6-8h)', 'Completo (8h+)'],
          datasets: [{
            data: distribucionDatos,
            backgroundColor: [
              'rgba(239, 68, 68, 0.7)',  // rojo
              'rgba(245, 158, 11, 0.7)', // amarillo
              'rgba(6, 182, 212, 0.7)',  // cyan
              'rgba(16, 185, 129, 0.7)'  // verde
            ],
            borderColor: [
              'rgb(239, 68, 68)',
              'rgb(245, 158, 11)',
              'rgb(6, 182, 212)',
              'rgb(16, 185, 129)'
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
              max: 1000,
              grid: {
                color: 'rgba(30, 39, 64, 0.3)'
              },
              ticks: {
                color: '#64748b',
                font: {
                  size: 11
                },
                stepSize: 100
              }
            }
          }
        }
      });

      // Procesar datos para Resumen de Presencia
      const presentes = datos.filter(emp => emp.entrada !== '-').length;
      const ausentes = datos.filter(emp => emp.entrada === '-').length;
      const tardanzas = datos.filter(emp => emp.tardanza !== '0:00' && emp.tardanza !== '-').length;
      const completas = distribucionDatos[3]; // 8h+

      // Gráfica 2: Resumen de Presencia
      new Chart(presenciaCanvas, {
        type: 'bar',
        data: {
          labels: ['Presentes', 'Ausentes', 'Tardanzas', '8h+ completas'],
          datasets: [{
            data: [presentes, ausentes, tardanzas, completas],
            backgroundColor: [
              'rgba(59, 130, 246, 0.7)',  // azul
              'rgba(239, 68, 68, 0.7)',   // rojo
              'rgba(245, 158, 11, 0.7)',  // amarillo
              'rgba(16, 185, 129, 0.7)'   // verde
            ],
            borderColor: [
              'rgb(59, 130, 246)',
              'rgb(239, 68, 68)',
              'rgb(245, 158, 11)',
              'rgb(16, 185, 129)'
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
              max: 1400,
              grid: {
                color: 'rgba(30, 39, 64, 0.3)'
              },
              ticks: {
                color: '#64748b',
                font: {
                  size: 11
                },
                stepSize: 200
              }
            }
          }
        }
      });
    });
  }, [datos]);

  // Función auxiliar para convertir formato "HH:MM" a minutos
  const convertirHorasAMinutos = (horaStr: string): number => {
    if (!horaStr || horaStr === '-') return 0;
    const [horas, minutos] = horaStr.split(':').map(Number);
    return (horas || 0) * 60 + (minutos || 0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Gráfica 1: Distribución de Horas */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center border border-blue-500/30">
                <span className="text-lg">📊</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Distribución de Horas
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Clasificación por rangos
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={chartDistribucionRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>

      {/* Gráfica 2: Resumen de Presencia */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-600/20 flex items-center justify-center border border-emerald-500/30">
                <span className="text-lg">👥</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Resumen de Presencia
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Estado general de empleados
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={chartPresenciaRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

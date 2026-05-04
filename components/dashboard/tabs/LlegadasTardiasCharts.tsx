"use client";

import React, { useEffect, useRef } from 'react';

interface LlegadasTardiasChartsProps {
  datos: any[];
}

export const LlegadasTardiasCharts: React.FC<LlegadasTardiasChartsProps> = ({ datos }) => {
  const chartTardanzaRef = useRef<HTMLCanvasElement>(null);
  const chartClasificacionRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!chartTardanzaRef.current || !chartClasificacionRef.current || !datos.length) return;

    const tardanzaCanvas = chartTardanzaRef.current;
    const clasificacionCanvas = chartClasificacionRef.current;

    // Import Chart.js dinámicamente
    import('chart.js').then(({ Chart, registerables }) => {
      Chart.register(...registerables);

      // Destruir gráficos existentes
      Chart.getChart(tardanzaCanvas)?.destroy();
      Chart.getChart(clasificacionCanvas)?.destroy();

      // Procesar datos para Tardanza por Empleado - Agrupar y calcular promedio
      const empleadosMap = new Map<string, { totalMinutos: number; count: number }>();
      
      datos
        .filter(emp => emp.tardanza && emp.tardanza !== '0:00' && emp.tardanza !== '-')
        .forEach(emp => {
          const nombre = emp.nombre.split(' ').slice(0, 2).join(' ');
          const minutos = convertirMinutos(emp.tardanza);
          
          if (empleadosMap.has(nombre)) {
            const actual = empleadosMap.get(nombre)!;
            empleadosMap.set(nombre, {
              totalMinutos: actual.totalMinutos + minutos,
              count: actual.count + 1
            });
          } else {
            empleadosMap.set(nombre, { totalMinutos: minutos, count: 1 });
          }
        });
      
      // Convertir a array con promedio calculado
      const datosConTardanza = Array.from(empleadosMap.entries())
        .map(([nombre, data]) => ({
          nombre,
          tardanzaMinutos: Math.round(data.totalMinutos / data.count), // Promedio redondeado
          cantidadRegistros: data.count
        }))
        .sort((a, b) => b.tardanzaMinutos - a.tardanzaMinutos); // Ordenar por mayor tardanza

      // Gráfica 1: Tardanza por Empleado (minutos) - altura limitada para scroll
      const barHeight = 32;
      const maxChartHeight = 340; // Altura máxima para alinearse con el gráfico derecho
      const calculatedHeight = Math.max(320, datosConTardanza.length * barHeight + 60);
      const chartHeight = Math.min(calculatedHeight, maxChartHeight);
      tardanzaCanvas.parentElement!.style.height = `${chartHeight}px`;
      
      new Chart(tardanzaCanvas, {
        type: 'bar',
        data: {
          labels: datosConTardanza.map(emp => emp.nombre),
          datasets: [{
            data: datosConTardanza.map(emp => emp.tardanzaMinutos),
            backgroundColor: datosConTardanza.map(emp => {
              if (emp.tardanzaMinutos > 60) return 'rgba(239, 68, 68, 0.7)'; // rojo
              if (emp.tardanzaMinutos > 15) return 'rgba(245, 158, 11, 0.7)'; // amarillo
              return 'rgba(6, 182, 212, 0.7)'; // cyan
            }),
            borderColor: datosConTardanza.map(emp => {
              if (emp.tardanzaMinutos > 60) return 'rgb(239, 68, 68)';
              if (emp.tardanzaMinutos > 15) return 'rgb(245, 158, 11)';
              return 'rgb(6, 182, 212)';
            }),
            borderWidth: 1,
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(17, 21, 32, 0.9)',
              titleColor: '#e2e8f0',
              bodyColor: '#94a3b8',
              borderColor: '#1e2740',
              borderWidth: 1,
              callbacks: {
                label: function(context) {
                  const empData = datosConTardanza[context.dataIndex];
                  const registros = empData.cantidadRegistros;
                  const promedioTexto = registros > 1 ? ` (promedio de ${registros} registros)` : '';
                  return `Tardanza: ${context.parsed.x} minutos${promedioTexto}`;
                }
              }
            }
          },
          scales: {
            x: {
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
            },
            y: {
              grid: {
                display: false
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

      // Procesar datos para Clasificación de Tardanzas
      const tardanzas = datos
        .filter(emp => emp.tardanza && emp.tardanza !== '0:00' && emp.tardanza !== '-')
        .map(emp => convertirMinutos(emp.tardanza));

      const leve = tardanzas.filter(min => min <= 15).length;
      const moderada = tardanzas.filter(min => min > 15 && min <= 60).length;
      const severa = tardanzas.filter(min => min > 60).length;

      // Gráfica 2: Clasificación de Tardanzas (Pie)
      new Chart(clasificacionCanvas, {
        type: 'pie',
        data: {
          labels: ['Leve (≤15min)', 'Moderada (15–60min)', 'Severa (>60min)'],
          datasets: [{
            data: [leve, moderada, severa],
            backgroundColor: [
              'rgba(6, 182, 212, 0.8)',  // cyan
              'rgba(245, 158, 11, 0.8)', // amarillo
              'rgba(239, 68, 68, 0.8)'   // rojo
            ],
            borderColor: [
              'rgb(6, 182, 212)',
              'rgb(245, 158, 11)',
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

  // Función auxiliar para convertir formato "HH:MM" a minutos
  const convertirMinutos = (horaStr: string): number => {
    if (!horaStr || horaStr === '-') return 0;
    const [horas, minutos] = horaStr.split(':').map(Number);
    return (horas || 0) * 60 + (minutos || 0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Gráfica 1: Tardanza por Empleado (minutos) - con scroll */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center border border-amber-500/30">
                <span className="text-lg">⏱</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Tardanza por Empleado
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Promedio de minutos de retraso
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {datos.filter(d => d.tardanza && d.tardanza !== '0:00' && d.tardanza !== '-').length} registros
              </span>
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
        <div className="relative p-6 overflow-y-auto" style={{ maxHeight: '380px' }}>
          <div className="relative flex items-center justify-center" style={{ minHeight: '320px' }}>
            <canvas ref={chartTardanzaRef} className="max-w-full" />
          </div>
        </div>
      </div>

      {/* Gráfica 2: Clasificación de Tardanzas */}
      <div className="group relative bg-gradient-to-br from-white dark:from-slate-800/80 to-slate-100 dark:to-slate-800/30 border border-gray-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:border-gray-200 dark:border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative p-6 border-b border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-600/20 flex items-center justify-center border border-red-500/30">
                <span className="text-lg">📊</span>
              </div>
              <div>
                <div className="font-mono text-xs font-bold tracking-wider uppercase text-slate-400">
                  Clasificación de Tardanzas
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Niveles de severidad
                </div>
              </div>
            </div>
            <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="relative p-6">
          <div className="relative h-64 flex items-center justify-center">
            <canvas ref={chartClasificacionRef} className="max-w-full max-h-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

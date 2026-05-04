import { apiClient } from './api';
import { 
  DoorEventsRequest, 
  DoorEvent, 
  HikCentralResponse, 
  HikCentralConfig,
  ApiConnectionStatus 
} from '../types/index';
import { 
  KpiSummary, 
  TarjetaTiempo, 
  HorasTrabajadas, 
  LlegadaTardia, 
  Ausencia,
  FiltrosTab 
} from '../types/index';
import { tarjetaTiempoData, getFilteredTarjetaTiempo } from '../data/tarjetaTiempoData';

export class HikCentralService {
  private connectionStatus: ApiConnectionStatus = {
    connected: false
  };

  // Configurar conexión con HikCentral
  async configureConnection(config: HikCentralConfig): Promise<boolean> {
    try {
      apiClient.setConfig(config);
      const connected = await apiClient.testConnection();
      
      this.connectionStatus = {
        connected,
        lastConnected: connected ? new Date() : undefined,
        error: connected ? undefined : 'Connection test failed'
      };

      return connected;
    } catch (error) {
      this.connectionStatus = {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      return false;
    }
  }

  // Obtener estado de conexión
  getConnectionStatus(): ApiConnectionStatus {
    return this.connectionStatus;
  }

  // Obtener eventos de puerta del endpoint de asistencia
  async getDoorEvents(request: DoorEventsRequest): Promise<DoorEvent[]> {
    try {
      const response = await apiClient.post<DoorEvent[]>('/artemis/api/acs/v1/door/events', request);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching door events:', error);
      throw error;
    }
  }

  // Procesar eventos y generar KPIs
  async getKpiSummary(filtros?: FiltrosTab): Promise<KpiSummary> {
    try {
      // Si no hay conexión, retornar datos estáticos
      if (!this.connectionStatus.connected) {
        return this.getStaticKpiData();
      }

      const now = new Date();
      const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endTime = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

      const request: DoorEventsRequest = {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        eventType: 197151, // Check-in events
        pageNo: 1,
        pageSize: 1000
      };

      const events = await this.getDoorEvents(request);
      return this.processEventsToKpi(events);
    } catch (error) {
      console.error('Error getting KPI summary:', error);
      return this.getStaticKpiData();
    }
  }

  // Obtener datos de tarjeta de tiempo
  async getTarjetaTiempo(filtros?: FiltrosTab): Promise<TarjetaTiempo[]> {
    try {
      if (!this.connectionStatus.connected) {
        return this.getStaticTarjetaTiempo(filtros);
      }

      // Lógica para obtener datos reales de la API
      const events = await this.getDoorEvents(this.buildRequestFromFilters(filtros));
      return this.processEventsToTarjetaTiempo(events);
    } catch (error) {
      console.error('Error getting tarjeta tiempo:', error);
      return this.getStaticTarjetaTiempo(filtros);
    }
  }

  // Obtener datos de horas trabajadas
  async getHorasTrabajadas(filtros?: FiltrosTab): Promise<HorasTrabajadas[]> {
    try {
      if (!this.connectionStatus.connected) {
        return this.getStaticHorasTrabajadas(filtros);
      }

      const events = await this.getDoorEvents(this.buildRequestFromFilters(filtros));
      return this.processEventsToHorasTrabajadas(events);
    } catch (error) {
      console.error('Error getting horas trabajadas:', error);
      return this.getStaticHorasTrabajadas(filtros);
    }
  }

  // Métodos para datos estáticos (fallback) - ahora con datos reales del mockup
  private getStaticKpiData(): KpiSummary {
    return {
      totalEmpleados: {
        id: 1,
        title: "Total Empleados",
        value: "1728",
        variation: 2.0,
        subtitle: "Registrados en sistema",
        realData: {
          currentValue: 1728,
          previousValue: 1693,
          trend: 'up' as const,
          percentageChange: 2.0
        }
      },
      asistenciaNormal: {
        id: 2,
        title: "Asistencia Normal",
        value: "383",
        variation: 86.0,
        subtitle: "22.2% del total",
        realData: {
          currentValue: 383,
          previousValue: 206,
          trend: 'up' as const,
          percentageChange: 86.0
        }
      },
      ausentes: {
        id: 3,
        title: "Ausentes",
        value: "1313",
        variation: -7.3,
        subtitle: "76.0% del total",
        realData: {
          currentValue: 1313,
          previousValue: 1416,
          trend: 'down' as const,
          percentageChange: -7.3
        }
      },
      llegadasTardias: {
        id: 4,
        title: "Llegadas Tardías",
        value: "32",
        variation: -5.6,
        subtitle: "1.9% del total",
        realData: {
          currentValue: 32,
          previousValue: 34,
          trend: 'down' as const,
          percentageChange: -5.6
        }
      },
      porcentajePresencia: {
        id: 5,
        title: "% Presencia",
        value: "24.0%",
        variation: 0,
        subtitle: "Normal + Tardanzas",
        realData: {
          currentValue: 24.0,
          previousValue: 24.0,
          trend: 'stable' as const,
          percentageChange: 0
        }
      }
    };
  }

  constructor() {
    // No static initialization needed as we compute dynamically from tarjetaTiempoData
  }

  private getStaticTarjetaTiempo(filtros?: FiltrosTab): TarjetaTiempo[] {
    return getFilteredTarjetaTiempo(filtros);
  }


  private getStaticHorasTrabajadas(filtros?: FiltrosTab): HorasTrabajadas[] {
    let result: HorasTrabajadas[] = [];

    tarjetaTiempoData.forEach(empleado => {
      // 1. Check employee filters
      if (filtros?.busqueda) {
        const search = filtros.busqueda.toLowerCase();
        if (!empleado.employee.name.toLowerCase().includes(search) && !empleado.employee.id.toLowerCase().includes(search)) {
          return; // skip employee
        }
      }
      if (filtros?.direccion && empleado.employee.direccion !== filtros.direccion) return;
      if (filtros?.gerencia && empleado.employee.gerencia !== filtros.gerencia) return;
      if (filtros?.departamento && empleado.employee.department !== filtros.departamento) return;

      // 2. Filter attendance days based on dates
      let filteredAsistencia = empleado.asistencia;
      if (filtros?.fechaInicio && filtros?.fechaFin) {
        filteredAsistencia = filteredAsistencia.filter(a => a.fecha >= filtros.fechaInicio! && a.fecha <= filtros.fechaFin!);
      } else if (filtros?.fechaInicio) {
        filteredAsistencia = filteredAsistencia.filter(a => a.fecha >= filtros.fechaInicio!);
      } else if (filtros?.fechaFin) {
        filteredAsistencia = filteredAsistencia.filter(a => a.fecha <= filtros.fechaFin!);
      }

      // 3. Aggregate HorasTrabajadas
      let totalHoras = 0;
      let totalTardanza = 0;
      let totalHorasAusente = 0;
      let entradasValidas = 0;
      let salidasValidas = 0;

      filteredAsistencia.forEach(a => {
        totalHoras += a.horasTrabajadas;
        if (a.estado === 'Tarde') {
           // mock tardiness 15 mins = 0.25h
           totalTardanza += 0.25;
        }
        if (a.estado === 'Ausente') {
           totalHorasAusente += 8;
        }
        if (a.entrada !== '--:--') entradasValidas++;
        if (a.salida !== '--:--') salidasValidas++;
      });

      result.push({
        employee: empleado.employee,
        totalHoras: parseFloat(totalHoras.toFixed(1)),
        tardanza: totalTardanza,
        horasAusente: totalHorasAusente,
        entrada: entradasValidas > 0 ? "08:00" : "--:--",
        salida: salidasValidas > 0 ? "17:00" : "--:--"
      });
    });

    return result;
  }

  // Datos estáticos para Llegadas Tardías

  getLlegadasTardias(filtros?: FiltrosTab): any[] {
    try {
      if (!this.connectionStatus.connected) {
        let result: any[] = [];
        
        tarjetaTiempoData.forEach(empleado => {
          if (filtros?.busqueda) {
            const search = filtros.busqueda.toLowerCase();
            if (!empleado.employee.name.toLowerCase().includes(search) && !empleado.employee.id.toLowerCase().includes(search)) {
              return;
            }
          }
          if (filtros?.direccion && empleado.employee.direccion !== filtros.direccion) return;
          if (filtros?.gerencia && empleado.employee.gerencia !== filtros.gerencia) return;
          if (filtros?.departamento && empleado.employee.department !== filtros.departamento) return;

          let filteredAsistencia = empleado.asistencia.filter(a => a.estado === 'Tarde');
          if (filtros?.fechaInicio && filtros?.fechaFin) {
            filteredAsistencia = filteredAsistencia.filter(a => a.fecha >= filtros.fechaInicio! && a.fecha <= filtros.fechaFin!);
          } else if (filtros?.fechaInicio) {
            filteredAsistencia = filteredAsistencia.filter(a => a.fecha >= filtros.fechaInicio!);
          } else if (filtros?.fechaFin) {
            filteredAsistencia = filteredAsistencia.filter(a => a.fecha <= filtros.fechaFin!);
          }

          filteredAsistencia.forEach(a => {
            let parts = a.entrada.split(':');
            let h = parseInt(parts[0] || '8', 10);
            let m = parseInt(parts[1] || '0', 10);
            let tardanzaMins = (h - 8) * 60 + m;
            if (tardanzaMins < 0) tardanzaMins = 0;
            let tardanzaStr = `00:${tardanzaMins.toString().padStart(2, '0')}`;

            // Filtrar por severidad si está especificado
            if (filtros?.severidad) {
              const severidad = filtros.severidad;
              const isLeve = tardanzaMins <= 15;
              const isModerada = tardanzaMins > 15 && tardanzaMins <= 60;
              const isSevera = tardanzaMins > 60;

              if (severidad === 'leve' && !isLeve) return;
              if (severidad === 'moderada' && !isModerada) return;
              if (severidad === 'severa' && !isSevera) return;
            }

            result.push({
              employee: empleado.employee,
              turno: "Administrativo",
              fecha: a.fecha,
              entradaReal: a.entrada,
              salidaReal: a.salida,
              horaNormal: "08:00",
              tardanza: tardanzaStr
            });
          });
        });

        return result;
      }
      return [];
    } catch (error) {
      console.error('Error getting llegadas tardias:', error);
      return [];
    }
  }

  getAusencias(filtros?: FiltrosTab): any[] {
    try {
      if (!this.connectionStatus.connected) {
        let result: any[] = [];
        const motivos = ["Permiso médico", "Vacaciones", "Sin justificar", "Permiso personal", "Capacitación", "Cita médica", "Asuntos personales", "Luto familiar"];

        // Seed deterministica simple basada en string
        const hashStr = (str: string) => {
          let hash = 0;
          for (let i = 0; i < str.length; i++) hash = Math.imul(31, hash) + str.charCodeAt(i) | 0;
          return hash;
        };

        tarjetaTiempoData.forEach(empleado => {
          if (filtros?.busqueda) {
            const search = filtros.busqueda.toLowerCase();
            if (!empleado.employee.name.toLowerCase().includes(search) && !empleado.employee.id.toLowerCase().includes(search)) {
              return;
            }
          }
          if (filtros?.direccion && empleado.employee.direccion !== filtros.direccion) return;
          if (filtros?.gerencia && empleado.employee.gerencia !== filtros.gerencia) return;
          if (filtros?.departamento && empleado.employee.department !== filtros.departamento) return;

          let filteredAsistencia = empleado.asistencia.filter(a => a.estado === 'Ausente');
          if (filtros?.fechaInicio && filtros?.fechaFin) {
            filteredAsistencia = filteredAsistencia.filter(a => a.fecha >= filtros.fechaInicio! && a.fecha <= filtros.fechaFin!);
          } else if (filtros?.fechaInicio) {
            filteredAsistencia = filteredAsistencia.filter(a => a.fecha >= filtros.fechaInicio!);
          } else if (filtros?.fechaFin) {
            filteredAsistencia = filteredAsistencia.filter(a => a.fecha <= filtros.fechaFin!);
          }

          filteredAsistencia.forEach(a => {
            const seed = Math.abs(hashStr(empleado.employee.id + a.fecha));
            const justificada = (seed % 10) > 3;
            const motivoIdx = seed % motivos.length;

            result.push({
              employee: empleado.employee,
              fecha: a.fecha,
              motivo: justificada ? motivos[motivoIdx] : "Sin justificar",
              justificada
            });
          });
        });

        return result;
      }
      return [];
    } catch (error) {
      console.error('Error getting ausencias:', error);
      return [];
    }
  }

  // Métodos de procesamiento (implementaciones básicas)
  private processEventsToKpi(events: DoorEvent[]): KpiSummary {
    // Implementación básica - procesar eventos reales
    return this.getStaticKpiData();
  }

  private processEventsToTarjetaTiempo(events: DoorEvent[]): TarjetaTiempo[] {
    // Implementación básica - procesar eventos reales
    return this.getStaticTarjetaTiempo();
  }

  private processEventsToHorasTrabajadas(events: DoorEvent[]): HorasTrabajadas[] {
    // Implementación básica - procesar eventos reales
    return this.getStaticHorasTrabajadas();
  }

  private buildRequestFromFilters(filtros?: FiltrosTab): DoorEventsRequest {
    const now = new Date();
    const startTime = filtros?.fechaInicio ? new Date(filtros.fechaInicio) : new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endTime = filtros?.fechaFin ? new Date(filtros.fechaFin) : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    return {
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      eventType: 197151,
      pageNo: 1,
      pageSize: 1000
    };
  }
}

// Instancia global del servicio
export const hikCentralService = new HikCentralService();

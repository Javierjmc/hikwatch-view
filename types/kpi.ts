// Interfaces para datos KPI del dashboard HikWatch

export interface RealKpiData {
  currentValue: number;
  previousValue: number;
  trend: 'up' | 'down' | 'stable';
  percentageChange: number;
}

export interface KpiData {
  id: number;
  title: string;
  value: string | number;
  variation: number;
  subtitle?: string;
  realData?: RealKpiData;
}

export interface KpiSummary {
  totalEmpleados: KpiData;
  asistenciaNormal: KpiData;
  ausentes: KpiData;
  llegadasTardias: KpiData;
  porcentajePresencia: KpiData;
}

// Tipos de colores para las tarjetas KPI según el diseño HTML
export type KpiColorType = 'kblue' | 'kgreen' | 'kred' | 'kyellow' | 'kcyan';

export interface KpiCardProps {
  id?: string | number;
  title: string;
  value: string | number;
  variation: number;
  colorType?: KpiColorType;
  subtitle?: string;
  loading?: boolean;
  realData?: RealKpiData;
}

// Interfaces para datos de empleados y registros de tiempo

export interface Employee {
  id: string;
  name: string;
  organization: string;
  department?: string;
  gerencia?: string;
  direccion?: string;
}

export interface AsistenciaDiaria {
  fecha: string; // YYYY-MM-DD
  estado: 'Normal' | 'Tarde' | 'Ausente';
  entrada: string;
  salida: string;
  horasTrabajadas: number;
}

export interface EmpleadoAsistencia {
  employee: Employee;
  asistencia: AsistenciaDiaria[];
  registros: number; // Total de dias
}

export interface TarjetaTiempo {
  employee: Employee;
  fecha: string;
  estado: 'Normal' | 'Tarde' | 'Ausente';
  entrada: string;
  salida: string;
  horasTrabajadas: number;
  registros: number;
}

export interface HorasTrabajadas {
  employee: Employee;
  totalHoras: number;
  entrada: string;
  salida: string;
  tardanza: number;
  horasAusente: number;
}

export interface LlegadaTardia {
  employee: Employee;
  turno: string;
  entradaReal: string;
  salidaReal: string;
  horaNormal: string;
  tardanza: string;
}

export interface Ausencia {
  employee: Employee;
  fecha: string;
  motivo?: string;
  justificada: boolean;
}

// Interfaces para filtros
export interface FiltrosTab {
  direccion?: string;
  gerencia?: string;
  departamento?: string;
  tipoFecha?: string;
  fechaInicio?: string;
  fechaFin?: string;
  busqueda?: string;
  estados?: string; // Multiple estados separated by commas
  rangoHoras?: string; // Sin asistencia / Parcial 1-6h / Incompleto 6-8h / Completo 8h+
  severidad?: string; // leve / moderada / severa
}

// Interfaces para paginación
export interface Paginacion {
  pagina: number;
  pageSize: number;
  total: number;
}

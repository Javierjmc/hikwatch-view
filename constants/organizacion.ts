// Constantes organizacionales centralizadas para toda la aplicación
// ESTE ARCHIVO ES LA FUENTE ÚNICA DE VERDAD

export interface Direccion {
  value: string;
  label: string;
}

export interface Gerencia {
  value: string;
  label: string;
}

export interface Departamento {
  value: string;
  label: string;
}

// Direcciones disponibles
export const DIRECCIONES: Direccion[] = [
  { value: 'dir_rrhh', label: 'Dirección de Recursos Humanos' },
  { value: 'dir_operativa', label: 'Dirección Operativa' },
  { value: 'dir_servicios', label: 'Dirección de Servicios' }
];

// Gerencias por dirección
export const GERENCIAS_POR_DIRECCION: Record<string, string[]> = {
  dir_rrhh: ['rrhh'],
  dir_operativa: ['tecnologia', 'operaciones'],
  dir_servicios: ['mantenimiento', 'logistica']
};

// Gerencias disponibles
export const GERENCIAS: Gerencia[] = [
  { value: 'tecnologia', label: 'Tecnología' },
  { value: 'operaciones', label: 'Operaciones' },
  { value: 'rrhh', label: 'Recursos Humanos' },
  { value: 'mantenimiento', label: 'Mantenimiento' },
  { value: 'logistica', label: 'Logística' }
];

// Departamentos por gerencia - Estructura jerárquica
export const DEPARTAMENTOS_POR_GERENCIA: Record<string, Departamento[]> = {
  tecnologia: [
    { value: 'Desarrollo Frontend', label: 'Desarrollo Frontend' },
    { value: 'Desarrollo Backend', label: 'Desarrollo Backend' },
    { value: 'Soporte Técnico', label: 'Soporte Técnico' },
    { value: 'Infraestructura', label: 'Infraestructura' },
    { value: 'QA', label: 'QA' }
  ],
  operaciones: [
    { value: 'Logística', label: 'Logística' },
    { value: 'Producción', label: 'Producción' },
    { value: 'Control de Calidad', label: 'Control de Calidad' },
    { value: 'Almacén', label: 'Almacén' }
  ],
  rrhh: [
    { value: 'Reclutamiento', label: 'Reclutamiento' },
    { value: 'Capacitación', label: 'Capacitación' },
    { value: 'Administración', label: 'Administración' },
    { value: 'Nóminas', label: 'Nóminas' }
  ],
  mantenimiento: [
    { value: 'Servicios Generales', label: 'Servicios Generales' },
    { value: 'Mantenimiento Preventivo', label: 'Mantenimiento Preventivo' },
    { value: 'Mantenimiento Correctivo', label: 'Mantenimiento Correctivo' }
  ],
  logistica: [
    { value: 'Distribución', label: 'Distribución' },
    { value: 'Transporte', label: 'Transporte' },
    { value: 'Almacén', label: 'Almacén' },
    { value: 'Inventarios', label: 'Inventarios' }
  ]
};

// Estados de asistencia
export const ESTADOS_ASISTENCIA = [
  { value: 'Normal', label: 'A Tiempo', color: 'emerald' },
  { value: 'Tarde', label: 'Tardanza', color: 'amber' },
  { value: 'Ausente', label: 'Ausente', color: 'red' }
];

// Estados de ausencias
export const ESTADOS_AUSENCIAS = [
  { value: '', label: 'Todos' },
  { value: 'justificada', label: 'Justificada' },
  { value: 'nojustificada', label: 'Sin Justificar' }
];

// Turnos disponibles
export const TURNOS = [
  { value: '', label: 'Todos' },
  { value: 'Administrativo', label: 'Administrativo' },
  { value: 'Matutino', label: 'Matutino' },
  { value: 'Vespertino', label: 'Vespertino' },
  { value: 'Nocturno', label: 'Nocturno' }
];

// Helper para obtener departamentos de una gerencia
export function getDepartamentosPorGerencia(gerencia: string): Departamento[] {
  return DEPARTAMENTOS_POR_GERENCIA[gerencia] || [];
}

// Helper para obtener label de dirección
export function getDireccionLabel(value: string): string {
  return DIRECCIONES.find(d => d.value === value)?.label || value;
}

// Helper para obtener gerencias de una dirección
export function getGerenciasPorDireccion(direccion: string): Gerencia[] {
  const gerenciaValues = GERENCIAS_POR_DIRECCION[direccion] || [];
  return GERENCIAS.filter(g => gerenciaValues.includes(g.value));
}

// Helper para obtener la dirección de una gerencia
export function getDireccionDeGerencia(gerencia: string): string | undefined {
  for (const [dir, gerencias] of Object.entries(GERENCIAS_POR_DIRECCION)) {
    if (gerencias.includes(gerencia)) return dir;
  }
  return undefined;
}

// Helper para obtener label de gerencia
export function getGerenciaLabel(value: string): string {
  return GERENCIAS.find(g => g.value === value)?.label || value;
}

// Helper para obtener label de departamento
export function getDepartamentoLabel(gerencia: string, value: string): string {
  const depts = DEPARTAMENTOS_POR_GERENCIA[gerencia] || [];
  return depts.find(d => d.value === value)?.label || value;
}

// Estructura completa para selectores
export const ESTRUCTURA_ORGANIZACIONAL = {
  direcciones: [{ value: '', label: 'Todas las direcciones' }, ...DIRECCIONES],
  gerencias: [{ value: '', label: 'Todas las gerencias' }, ...GERENCIAS],
  departamentosPorGerencia: Object.fromEntries(
    Object.entries(DEPARTAMENTOS_POR_GERENCIA).map(([key, value]) => [
      key,
      [{ value: '', label: 'Todos los departamentos' }, ...value]
    ])
  )
};

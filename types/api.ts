// Interfaces para API HikCentral Professional OpenAPI v2.6.1

export interface HikCentralConfig {
  host: string; // IP:PUERTO ej: "192.168.1.100:443"
  appKey: string;
  appSecret: string;
  useHttps?: boolean;
}

export interface ApiConnectionStatus {
  connected: boolean;
  lastConnected?: Date;
  error?: string;
}

// Request para endpoint de eventos de puerta
export interface DoorEventsRequest {
  startTime: string; // ISO 8601 format
  endTime: string;   // ISO 8601 format
  eventType: number; // 197151 para eventos de asistencia
  pageNo: number;
  pageSize: number;
}

// Response de la API HikCentral
export interface HikCentralResponse<T> {
  code: number;
  msg: string;
  data: T;
}

export interface DoorEvent {
  employeeId?: string;
  employeeName?: string;
  orgIndexCode?: string;
  orgName?: string;
  time: string; // ISO 8601
  eventType: number;
  doorName?: string;
  deviceName?: string;
}

// Tipos de eventos
export enum EventType {
  CHECK_IN = 197151,
  CHECK_OUT = 197152,
}

// Estados de conexión API
export enum ApiStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error'
}

// Error types
export interface ApiError {
  code: number;
  message: string;
  details?: any;
}

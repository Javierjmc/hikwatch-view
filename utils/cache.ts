// Sistema de caché LRU (Least Recently Used) para filtros dinámicos

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
}

interface CacheConfig {
  maxSize: number; // Máximo número de entradas
  maxAge: number; // Tiempo de vida en milisegundos (5 minutos por defecto)
  storageQuota: number; // Cuota de localStorage en bytes (10MB por defecto)
}

export class LRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private config: CacheConfig;
  private storageKey: string;
  private isClient: boolean;

  constructor(storageKey: string, config: Partial<CacheConfig> = {}) {
    this.storageKey = storageKey;
    this.config = {
      maxSize: 100,
      maxAge: 5 * 60 * 1000, // 5 minutos
      storageQuota: 10 * 1024 * 1024, // 10MB
      ...config
    };
    this.isClient = typeof window !== 'undefined' && typeof localStorage !== 'undefined';
    
    // Solo cargar desde storage si estamos en el cliente
    if (this.isClient) {
      this.loadFromStorage();
    }
  }

  // Generar clave única para combinación de filtros
  private generateKey(filters: Record<string, any>): string {
    const sortedKeys = Object.keys(filters).sort();
    const keyParts = sortedKeys.map(key => {
      const value = filters[key];
      return value ? `${key}:${value}` : '';
    }).filter(Boolean);
    
    return keyParts.join('|');
  }

  // Serializar entrada para localStorage
  private serializeEntry(entry: CacheEntry<T>): string {
    return JSON.stringify({
      data: entry.data,
      timestamp: entry.timestamp,
      accessCount: entry.accessCount,
      lastAccessed: entry.lastAccessed
    });
  }

  // Deserializar entrada desde localStorage
  private deserializeEntry(serialized: string): CacheEntry<T> | null {
    try {
      const parsed = JSON.parse(serialized);
      return {
        data: parsed.data,
        timestamp: parsed.timestamp,
        accessCount: parsed.accessCount || 0,
        lastAccessed: parsed.lastAccessed || parsed.timestamp
      };
    } catch {
      return null;
    }
  }

  // Cargar caché desde localStorage
  private loadFromStorage(): void {
    if (!this.isClient) return;
    
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return;

      const entries: Record<string, string> = JSON.parse(stored);
      const now = Date.now();

      Object.entries(entries).forEach(([key, serialized]) => {
        const entry = this.deserializeEntry(serialized);
        if (entry && (now - entry.timestamp) < this.config.maxAge) {
          this.cache.set(key, entry);
        }
      });
    } catch (error) {
      console.warn('Error loading cache from storage:', error);
      // Limpiar storage corrupto
      try {
        localStorage.removeItem(this.storageKey);
      } catch {
        // Ignorar si localStorage no está disponible
      }
    }
  }

  // Guardar caché a localStorage
  private saveToStorage(): void {
    if (!this.isClient) return;
    
    try {
      const entries: Record<string, string> = {};
      this.cache.forEach((entry, key) => {
        entries[key] = this.serializeEntry(entry);
      });
      
      const serialized = JSON.stringify(entries);
      const size = new Blob([serialized]).size;
      
      if (size <= this.config.storageQuota) {
        localStorage.setItem(this.storageKey, serialized);
      } else {
        console.warn('Cache size exceeds quota, clearing storage');
        localStorage.removeItem(this.storageKey);
      }
    } catch (error) {
      console.warn('Error saving cache to storage:', error);
    }
  }

  // Eliminar entrada menos usada
  private evictLeastUsed(): void {
    let leastUsedKey: string | null = null;
    let leastScore = Infinity;

    this.cache.forEach((entry, key) => {
      // Calcular score: accessCount / age
      const age = Date.now() - entry.lastAccessed;
      const score = entry.accessCount / Math.max(age, 1);
      
      if (score < leastScore) {
        leastScore = score;
        leastUsedKey = key;
      }
    });

    if (leastUsedKey) {
      this.cache.delete(leastUsedKey);
    }
  }

  // Limpiar entradas expiradas
  private cleanExpired(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    this.cache.forEach((entry, key) => {
      if ((now - entry.timestamp) > this.config.maxAge) {
        expiredKeys.push(key);
      }
    });

    expiredKeys.forEach(key => this.cache.delete(key));
  }

  // Obtener datos del caché
  get(filters: Record<string, any>): T | null {
    const key = this.generateKey(filters);
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    const now = Date.now();
    
    // Verificar si ha expirado
    if ((now - entry.timestamp) > this.config.maxAge) {
      this.cache.delete(key);
      this.saveToStorage();
      return null;
    }

    // Actualizar estadísticas de acceso
    entry.accessCount++;
    entry.lastAccessed = now;
    
    return entry.data;
  }

  // Guardar datos en caché
  set(filters: Record<string, any>, data: T): void {
    const key = this.generateKey(filters);
    const now = Date.now();

    // Limpiar entradas expiradas
    this.cleanExpired();

    // Si el caché está lleno, eliminar la menos usada
    if (this.cache.size >= this.config.maxSize) {
      this.evictLeastUsed();
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      accessCount: 1,
      lastAccessed: now
    };

    this.cache.set(key, entry);
    this.saveToStorage();
  }

  // Invalidar entradas que coincidan con filtros parciales
  invalidate(partialFilters: Partial<Record<string, any>>): void {
    const keysToDelete: string[] = [];

    this.cache.forEach((entry, key) => {
      // Verificar si la clave contiene los filtros parciales
      const matches = Object.entries(partialFilters).every(([filterKey, filterValue]) => {
        if (!filterValue) return true; // Skip undefined/null values
        return key.includes(`${filterKey}:${filterValue}`);
      });

      if (matches) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach(key => this.cache.delete(key));
    
    if (keysToDelete.length > 0) {
      this.saveToStorage();
    }
  }

  // Limpiar todo el caché
  clear(): void {
    this.cache.clear();
    localStorage.removeItem(this.storageKey);
  }

  // Obtener estadísticas del caché
  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    memoryUsage: number;
  } {
    const totalAccess = Array.from(this.cache.values())
      .reduce((sum, entry) => sum + entry.accessCount, 0);
    
    const hitRate = totalAccess > 0 ? totalAccess / this.cache.size : 0;

    // Estimación de uso de memoria
    const memoryUsage = JSON.stringify(
      Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        entry: this.serializeEntry(entry)
      }))
    ).length;

    return {
      size: this.cache.size,
      maxSize: this.config.maxSize,
      hitRate,
      memoryUsage
    };
  }

  // Verificar si una clave existe y no ha expirado
  has(filters: Record<string, any>): boolean {
    const key = this.generateKey(filters);
    const entry = this.cache.get(key);

    if (!entry) return false;

    const now = Date.now();
    if ((now - entry.timestamp) > this.config.maxAge) {
      this.cache.delete(key);
      this.saveToStorage();
      return false;
    }

    return true;
  }
}

// Función para crear instancias de caché de forma segura (solo en cliente)
const createCacheInstance = <T>(storageKey: string, config: Partial<CacheConfig> = {}) => {
  // Solo crear la instancia si estamos en el cliente
  if (typeof window === 'undefined') {
    // Devolver una instancia dummy que no usa localStorage para el servidor
    return new LRUCache<T>(storageKey, { ...config, storageQuota: 0 });
  }
  return new LRUCache<T>(storageKey, config);
};

// Instancias de caché preconfiguradas para diferentes tipos de datos
export const tarjetaTiempoCache = createCacheInstance<any>('hikwatch_tarjeta_tiempo', {
  maxSize: 50,
  maxAge: 5 * 60 * 1000, // 5 minutos
  storageQuota: 5 * 1024 * 1024 // 5MB
});

export const horasTrabajadasCache = createCacheInstance<any>('hikwatch_horas_trabajadas', {
  maxSize: 30,
  maxAge: 5 * 60 * 1000,
  storageQuota: 3 * 1024 * 1024 // 3MB
});

export const llegadasTardiasCache = createCacheInstance<any>('hikwatch_llegadas_tardias', {
  maxSize: 30,
  maxAge: 5 * 60 * 1000,
  storageQuota: 3 * 1024 * 1024 // 3MB
});

export const ausenciasCache = createCacheInstance<any>('hikwatch_ausencias', {
  maxSize: 30,
  maxAge: 5 * 60 * 1000,
  storageQuota: 3 * 1024 * 1024 // 3MB
});

export const kpiCache = createCacheInstance<any>('hikwatch_kpi', {
  maxSize: 20,
  maxAge: 5 * 60 * 1000,
  storageQuota: 2 * 1024 * 1024 // 2MB
});

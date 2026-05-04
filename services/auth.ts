import { HikCentralConfig } from '../types/index';

// Clave para almacenamiento encriptado en localStorage
const STORAGE_KEY = 'hikcentral_config';

// Servicios de autenticación y almacenamiento seguro
export class AuthService {
  // Guardar configuración de forma segura
  static saveConfig(config: HikCentralConfig): void {
    try {
      // En producción, esto debería usar encriptación real
      // Por ahora, usamos JSON simple para desarrollo
      const encrypted = btoa(JSON.stringify(config));
      localStorage.setItem(STORAGE_KEY, encrypted);
    } catch (error) {
      console.error('Error saving config:', error);
    }
  }

  // Recuperar configuración
  static getConfig(): HikCentralConfig | null {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEY);
      if (!encrypted) return null;
      
      const decrypted = atob(encrypted);
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Error loading config:', error);
      this.clearConfig();
      return null;
    }
  }

  // Limpiar configuración
  static clearConfig(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  // Validar configuración básica
  static validateConfig(config: HikCentralConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!config.host) {
      errors.push('El host es requerido (ej: 192.168.1.100:443)');
    } else {
      // Validar formato IP:PUERTO
      const hostPattern = /^(\d{1,3}\.){3}\d{1,3}:\d+$/;
      if (!hostPattern.test(config.host)) {
        errors.push('Formato de host inválido. Use: IP:PUERTO (ej: 192.168.1.100:443)');
      }
    }

    if (!config.appKey) {
      errors.push('La App Key es requerida');
    }

    if (!config.appSecret) {
      errors.push('La App Secret es requerida');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Generar configuración por defecto para desarrollo
  static getDefaultConfig(): HikCentralConfig {
    return {
      host: '192.168.1.100:443',
      appKey: '',
      appSecret: '',
      useHttps: true
    };
  }

  // Encriptar datos sensibles (implementación básica)
  static encrypt(data: string): string {
    // En producción, usar algoritmos de encriptación reales como AES
    return btoa(data);
  }

  // Desencriptar datos sensibles
  static decrypt(encrypted: string): string {
    try {
      return atob(encrypted);
    } catch (error) {
      console.error('Decryption error:', error);
      return '';
    }
  }
}

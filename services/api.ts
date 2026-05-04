import { HikCentralConfig, HikCentralResponse, ApiError } from '../types/index';

// Cliente HTTP base para HikCentral API
export class ApiClient {
  private config: HikCentralConfig | null = null;
  private baseUrl: string = '';

  setConfig(config: HikCentralConfig) {
    this.config = config;
    const protocol = config.useHttps !== false ? 'https' : 'http';
    this.baseUrl = `${protocol}://${config.host}`;
  }

  private generateSignature(method: string, path: string, body: string, timestamp: number): string {
    if (!this.config) {
      throw new Error('API config not set');
    }

    // Implementación básica de firma para HikCentral API
    // NOTA: Esta es una implementación simplificada, 
    // la firma real puede requerir lógica más compleja según documentación de HikCentral
    const stringToSign = [
      method,
      path,
      body,
      this.config.appKey,
      timestamp.toString()
    ].join('\n');

    // En producción, esto debería usar HMAC-SHA256
    return btoa(stringToSign);
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any
  ): Promise<HikCentralResponse<T>> {
    if (!this.config) {
      throw new Error('API config not set');
    }

    const timestamp = Date.now();
    const bodyStr = body ? JSON.stringify(body) : '';
    const signature = this.generateSignature(method, path, bodyStr, timestamp);

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'x-ca-key': this.config.appKey,
      'x-ca-signature': signature,
      'x-ca-timestamp': timestamp.toString(),
    };

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: bodyStr || undefined,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      const apiError: ApiError = {
        code: -1,
        message: error instanceof Error ? error.message : 'Unknown error',
        details: error
      };
      throw apiError;
    }
  }

  async get<T>(path: string): Promise<HikCentralResponse<T>> {
    return this.request<T>('GET', path);
  }

  async post<T>(path: string, body?: any): Promise<HikCentralResponse<T>> {
    return this.request<T>('POST', path, body);
  }

  async put<T>(path: string, body?: any): Promise<HikCentralResponse<T>> {
    return this.request<T>('PUT', path, body);
  }

  async delete<T>(path: string): Promise<HikCentralResponse<T>> {
    return this.request<T>('DELETE', path);
  }

  // Método para verificar conexión
  async testConnection(): Promise<boolean> {
    try {
      // Endpoint de prueba - puede variar según la API real
      await this.get('/artemis/api/resource/v1/api/system/version');
      return true;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}

// Instancia global del cliente
export const apiClient = new ApiClient();

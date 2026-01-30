// Configuration de l'API Machtech
const API_BASE_URL = import.meta.env.DEV ? '' : 'http://127.0.0.1:5000';

// Types pour les réponses API
export interface CaptchaResponse {
  captcha_id: string;
  image: string; // data:image/png;base64,...
}

export interface CaptchaValidateRequest {
  captcha_id: string;
  captcha_text: string;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  username: string;
  job: string;
  country: string;
  email: string;
  password: string;
  captcha_id: string;
  captcha_text: string;
}

export interface User {
  id: number;
  full_name: string;
  username: string;
  job: string;
  country: string;
  email: string;
  created_at?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface LoginResponse {
  message: string;
  user: User;
  tokens: AuthTokens;
}

export interface RegisterResponse {
  message: string;
  user: User;
  tokens: AuthTokens;
}

// Classe d'erreur personnalisée pour l'API
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Service API principal
class ApiService {
  private baseURL: string;
  private accessToken: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.loadTokensFromStorage();
  }

  private loadTokensFromStorage() {
    this.accessToken = localStorage.getItem('machtech_access_token');
  }

  private saveTokensToStorage(tokens: AuthTokens) {
    localStorage.setItem('machtech_access_token', tokens.access_token);
    localStorage.setItem('machtech_refresh_token', tokens.refresh_token);
    localStorage.setItem('machtech_token_expires', (Date.now() + tokens.expires_in * 1000).toString());
    this.accessToken = tokens.access_token;
  }

  private clearTokensFromStorage() {
    localStorage.removeItem('machtech_access_token');
    localStorage.removeItem('machtech_refresh_token');
    localStorage.removeItem('machtech_token_expires');
    this.accessToken = null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Ajouter le token d'authentification si disponible
    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new ApiError(
          data.error || `HTTP error! status: ${response.status}`,
          response.status,
          data
        );
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError('Network error occurred');
    }
  }

  // CAPTCHA endpoints
  async getCaptcha(): Promise<CaptchaResponse> {
    return this.request<CaptchaResponse>('/api/captcha/');
  }

  async validateCaptcha(captchaData: CaptchaValidateRequest): Promise<ApiResponse> {
    return this.request<ApiResponse>('/api/captcha/validate', {
      method: 'POST',
      body: JSON.stringify(captchaData),
    });
  }

  async refreshCaptcha(): Promise<CaptchaResponse> {
    return this.request<CaptchaResponse>('/api/captcha/refresh', {
      method: 'POST',
    });
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/api/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Sauvegarder les tokens après une connexion réussie
    this.saveTokensToStorage(response.tokens);
    
    return response;
  }

  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    const response = await this.request<RegisterResponse>('/api/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    // Sauvegarder les tokens après une inscription réussie
    this.saveTokensToStorage(response.tokens);
    
    return response;
  }

  async getUser(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/api/user/');
  }

  // Méthode de déconnexion
  logout() {
    this.clearTokensFromStorage();
  }

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated(): boolean {
    if (!this.accessToken) return false;
    
    const expires = localStorage.getItem('machtech_token_expires');
    if (!expires) return false;
    
    return Date.now() < parseInt(expires);
  }

  // Obtenir le token actuel
  getAccessToken(): string | null {
    return this.accessToken;
  }
}

// Exporter une instance unique du service API
export const apiService = new ApiService();
export default apiService;

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService, User, RegisterRequest, LoginRequest, ApiError } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, captchaId?: string, captchaText?: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
}

interface RegisterData {
  full_name: string;
  username: string;
  email: string;
  password: string;
  job: string;
  country: string;
  captcha_id: string;
  captcha_text: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const initializeAuth = async () => {
      if (apiService.isAuthenticated()) {
        try {
          const response = await apiService.getUser();
          setUser(response.user);
        } catch (error) {
          console.error('Failed to restore session:', error);
          apiService.logout();
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string, captchaId?: string, captchaText?: string) => {
    setIsLoading(true);
    try {
      // Préparer la requête de login
      const loginRequest: LoginRequest & { captcha_id?: string; captcha_text?: string } = {
        email,
        password,
      };

      // Ajouter le CAPTCHA seulement s'il est fourni
      if (captchaId && captchaText) {
        loginRequest.captcha_id = captchaId;
        loginRequest.captcha_text = captchaText;
      }

      const response = await apiService.login(loginRequest as any);
      setUser(response.user);
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(error.message);
      }
      throw new Error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterData) => {
    setIsLoading(true);
    try {
      const registerRequest: RegisterRequest = {
        full_name: userData.full_name,
        username: userData.username,
        email: userData.email,
        password: userData.password,
        job: userData.job,
        country: userData.country,
        captcha_id: userData.captcha_id,
        captcha_text: userData.captcha_text,
      };
      
      const response = await apiService.register(registerRequest);
      setUser(response.user);
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(error.message);
      }
      throw new Error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: string;
  username: string;
  displayName: string;
  phoneNumber?: string;
  avatar?: string;
  isOnline: boolean;
  securitySettings?: {
    autoDeleteMessages: boolean;
    messageRetentionDays: number;
    requirePingForContact: boolean;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
  sendVerificationCode: (phoneNumber: string) => Promise<any>;
  verifyCode: (phoneNumber: string, code: string, username?: string, displayName?: string) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Configurar axios
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
axios.defaults.baseURL = API_BASE_URL;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const isAuthenticated = !!user;
  
  // Verificar token ao carregar a aplicação
  useEffect(() => {
    const token = localStorage.getItem('ping_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      verifyToken();
    } else {
      setIsLoading(false);
    }
  }, []);
  
  const verifyToken = async () => {
    try {
      const response = await axios.get('/api/auth/verify-token');
      setUser(response.data.user);
    } catch (error) {
      console.error('Token inválido:', error);
      localStorage.removeItem('ping_token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setIsLoading(false);
    }
  };
  
  const login = (token: string, userData: User) => {
    localStorage.setItem('ping_token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };
  
  const logout = async () => {
    try {
      await axios.post('/api/auth/logout');
    } catch (error) {
      console.error('Erro no logout:', error);
    } finally {
      localStorage.removeItem('ping_token');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
    }
  };
  
  const sendVerificationCode = async (phoneNumber: string) => {
    try {
      const response = await axios.post('/api/auth/send-verification', {
        phoneNumber
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao enviar código');
    }
  };
  
  const verifyCode = async (phoneNumber: string, code: string, username?: string, displayName?: string) => {
    try {
      const response = await axios.post('/api/auth/verify-code', {
        phoneNumber,
        code,
        username,
        displayName
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro na verificação');
    }
  };
  
  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    sendVerificationCode,
    verifyCode
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
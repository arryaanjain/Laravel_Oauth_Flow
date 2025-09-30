import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { API_CONFIG } from '../config/api';

// Configure axios
axios.defaults.baseURL = API_CONFIG.BASE_URL;
axios.defaults.withCredentials = true;

interface User {
  id: number;
  name: string;
  email: string;
  google_id?: string;
  has_password: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, passwordConfirmation: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  setToken: (token: string) => void;
  setPassword: (password: string, passwordConfirmation: string) => Promise<void>;
  refreshTokens: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Store tokens securely and clean up any legacy data
  const storeTokens = (accessToken: string, refreshToken: string, userData: User) => {
    // Clean up any legacy auth keys first
    cleanupLegacyAuthData();
    
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    // Set default authorization header
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  };

  // Clean up legacy and deprecated auth data
  const cleanupLegacyAuthData = () => {
    // Remove deprecated auth keys
    const deprecatedKeys = ['token', 'loggedIn', 'session_id', 'auth_token'];
    deprecatedKeys.forEach(key => localStorage.removeItem(key));
    
    // Note: Business data should be moved to proper contexts, not just removed
    // Examples: companyEmail, companyGST, vendorEmail, vendorGST, userType
    console.warn('🧹 AuthContext: Cleaned up deprecated auth keys. Business data should be managed in separate contexts.');
  };

  // Clear tokens and only auth-related data
  const clearTokens = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  // Refresh tokens
  const refreshTokens = async (): Promise<boolean> => {
    const storedRefreshToken = localStorage.getItem('refresh_token');
    
    if (!storedRefreshToken) {
      clearTokens();
      return false;
    }

    try {
      const response = await axios.post(API_CONFIG.ENDPOINTS.REFRESH, {
        refresh_token: storedRefreshToken
      });

      const { access_token, refresh_token, user: userData } = response.data;
      
      storeTokens(access_token, refresh_token, userData);
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      clearTokens();
      return false;
    }
  };

  // Setup axios interceptors for automatic token refresh
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        const accessToken = localStorage.getItem('access_token');
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          const refreshSuccess = await refreshTokens();
          if (refreshSuccess) {
            // Retry the original request with new token
            const newToken = localStorage.getItem('access_token');
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return axios(originalRequest);
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  // Check if user is authenticated on app load
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const accessToken = localStorage.getItem('access_token');
      const refreshToken = localStorage.getItem('refresh_token');
      const storedUser = localStorage.getItem('user');
      
      if (accessToken && refreshToken && storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
          
          // Optionally verify token validity
          try {
            await axios.get(API_CONFIG.ENDPOINTS.ME);
          } catch (error) {
            // Token might be expired, try to refresh
            await refreshTokens();
          }
        } catch (error) {
          console.error('Failed to parse stored user data:', error);
          clearTokens();
        }
      }
    } catch (error) {
      clearTokens();
    } finally {
      setLoading(false);
    }
  };

  const setToken = (token: string) => {
    // This method is for backward compatibility with OAuth callback
    // It expects the old format where only access token was provided
    localStorage.setItem('access_token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    checkAuth();
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(API_CONFIG.ENDPOINTS.LOGIN, {
        email,
        password,
      });

      const { access_token, refresh_token, user } = response.data;
      storeTokens(access_token, refresh_token, user);
    } catch (error: any) {
      // Pass through the entire error object so components can access response data
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string, passwordConfirmation: string) => {
    try {
      const response = await axios.post(API_CONFIG.ENDPOINTS.REGISTER, {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      const { access_token, refresh_token, user } = response.data;
      storeTokens(access_token, refresh_token, user);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  };

  const logout = async () => {
    try {
      await axios.post(API_CONFIG.ENDPOINTS.LOGOUT);
    } catch (error) {
      // Even if the API call fails, we should clear local auth state
      console.error('Logout API call failed:', error);
    } finally {
      clearTokens();
    }
  };

  const logoutAll = async () => {
    try {
      await axios.post(API_CONFIG.ENDPOINTS.LOGOUT_ALL);
    } catch (error) {
      console.error('Logout all API call failed:', error);
    } finally {
      clearTokens();
    }
  };

  const setPassword = async (password: string, passwordConfirmation: string) => {
    try {
      const response = await axios.post(API_CONFIG.ENDPOINTS.SET_PASSWORD, {
        password,
        password_confirmation: passwordConfirmation,
      });
      
      // Update user data to reflect password is now set
      if (user) {
        const updatedUser = { ...user, has_password: true };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      return response.data;
    } catch (error: any) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        logoutAll,
        setToken,
        setPassword,
        refreshTokens,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

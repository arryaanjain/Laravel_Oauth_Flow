// API configuration utility
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  
  // API endpoints
  ENDPOINTS: {
    LOGIN: '/api/login',
    REGISTER: '/api/register',
    LOGOUT: '/api/logout',
    ME: '/api/me',
    SET_PASSWORD: '/api/set-password',
    GOOGLE_AUTH: '/auth/google',
    GOOGLE_CALLBACK: '/auth/google/callback',
  },
  
  // Helper function to get full URL
  getFullUrl: (endpoint: string): string => {
    return `${API_CONFIG.BASE_URL}${endpoint}`;
  },
  
  // Helper function for OAuth URLs
  getOAuthUrl: (provider: 'google'): string => {
    return `${API_CONFIG.BASE_URL}/auth/${provider}`;
  }
};

// Environment helper
export const ENV = {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
};

export default API_CONFIG;

// Environment validation utility
import { ENV, API_CONFIG } from './api';

export const validateEnvironment = () => {
  const issues: string[] = [];
  
  // Check if API base URL is configured
  if (!ENV.apiBaseUrl) {
    issues.push('VITE_API_BASE_URL is not configured');
  }
  
  // Check if using default localhost in production
  if (ENV.isProduction && ENV.apiBaseUrl?.includes('localhost')) {
    issues.push('Using localhost URL in production build');
  }
  
  // Check if URL is properly formatted
  if (ENV.apiBaseUrl && !ENV.apiBaseUrl.startsWith('http')) {
    issues.push('VITE_API_BASE_URL must start with http:// or https://');
  }
  
  return {
    isValid: issues.length === 0,
    issues,
    config: {
      environment: ENV.isProduction ? 'production' : 'development',
      apiBaseUrl: API_CONFIG.BASE_URL,
      isDev: ENV.isDevelopment,
      isProd: ENV.isProduction,
    }
  };
};

// Log environment info in development
if (ENV.isDevelopment) {
  const validation = validateEnvironment();
  console.log('🔧 Environment Configuration:', validation.config);
  
  if (!validation.isValid) {
    console.warn('⚠️ Environment Issues:', validation.issues);
  } else {
    console.log('✅ Environment configuration is valid');
  }
}

export default validateEnvironment;

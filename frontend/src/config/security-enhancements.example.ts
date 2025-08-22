// Enhanced AuthContext with additional security features
import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { API_CONFIG } from '../config/api';

// Security configuration
const SECURITY_CONFIG = {
  TOKEN_CHECK_INTERVAL: 5 * 60 * 1000, // Check token validity every 5 minutes
  SESSION_WARNING_TIME: 25 * 60 * 1000, // Warn 5 minutes before 30-minute timeout
  MAX_SESSION_TIME: 30 * 60 * 1000, // 30 minute max session
  USE_SESSION_STORAGE: false, // Set to true for higher security (logout on tab close)
};

// Enhanced token management
const tokenStorage = {
  get: () => {
    if (SECURITY_CONFIG.USE_SESSION_STORAGE) {
      return sessionStorage.getItem('token');
    }
    return localStorage.getItem('token');
  },
  
  set: (token: string) => {
    if (SECURITY_CONFIG.USE_SESSION_STORAGE) {
      sessionStorage.setItem('token', token);
    } else {
      localStorage.setItem('token', token);
    }
  },
  
  remove: () => {
    sessionStorage.removeItem('token');
    localStorage.removeItem('token');
  }
};

// Rest of your AuthContext implementation...
// This is just an example of how you could enhance security if needed

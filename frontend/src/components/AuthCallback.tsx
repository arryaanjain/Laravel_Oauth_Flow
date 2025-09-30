import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const { setToken } = useAuth();

  useEffect(() => {
    const handleCallback = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const tokens = urlParams.get('tokens');
      const token = urlParams.get('token'); // Fallback for old format
      const error = urlParams.get('error');

      if (error) {
        // Handle OAuth error
        navigate('/login?error=' + error);
        return;
      }

      if (tokens) {
        try {
          // New format: decode the tokens object
          const tokenData = JSON.parse(atob(tokens));
          const { access_token, refresh_token, user } = tokenData;
          
          // Store tokens manually since setToken doesn't handle refresh tokens
          localStorage.setItem('access_token', access_token);
          localStorage.setItem('refresh_token', refresh_token);
          localStorage.setItem('user', JSON.stringify(user));
          
          // Trigger auth context update
          setToken(access_token);
          navigate('/dashboard');
        } catch (error) {
          console.error('Failed to parse tokens:', error);
          navigate('/login?error=invalid_tokens');
        }
      } else if (token) {
        // Old format: single token (fallback)
        setToken(token);
        navigate('/dashboard');
      } else {
        // No token found, redirect to login
        navigate('/login');
      }
    };

    handleCallback();
  }, [navigate, setToken]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Processing authentication...</p>
      </div>
    </div>
  );
};

export default AuthCallback;

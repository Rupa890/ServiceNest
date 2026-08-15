import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null); // 'user' | 'provider'
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.data);
          setUserType(res.data.userType);
          setIsAuthenticated(true);
        } catch (error) {
          console.error('Session restoration failed:', error);
          logout();
        }
      }
      setIsLoading(false);
    };

    restoreSession();
  }, []);

  const login = async (email, password, type = 'user') => {
    const endpoint = type === 'provider' ? '/auth/login-provider' : '/auth/login';
    const res = await api.post(endpoint, { email, password });
    
    if (res.data.success) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data.data);
      setUserType(res.data.userType);
      setIsAuthenticated(true);
      return res.data;
    }
  };

  const register = async (userData, type = 'user') => {
    const endpoint = type === 'provider' ? '/auth/register-provider' : '/auth/register';
    const res = await api.post(endpoint, userData);
    
    if (res.data.success) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data.data);
      setUserType(res.data.userType);
      setIsAuthenticated(true);
      return res.data;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setUserType(null);
    setIsAuthenticated(false);
    // Optionally call backend logout to invalidate session if backend supports token blacklisting
    // api.post('/auth/logout').catch(() => {});
  };

  return (
    <AuthContext.Provider value={{ user, userType, isAuthenticated, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

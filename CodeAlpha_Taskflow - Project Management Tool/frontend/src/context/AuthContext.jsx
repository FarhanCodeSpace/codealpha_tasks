import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem('taskflow_token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
        } catch (err) {
          console.error('Auth verification failed:', err);
          localStorage.removeItem('taskflow_token');
        }
      }
      setLoading(false);
    }
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('taskflow_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const demoLogin = async (email) => {
    const res = await api.post('/auth/demo-login', { email });
    localStorage.setItem('taskflow_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (name, email, password, avatar_url) => {
    const res = await api.post('/auth/register', { name, email, password, avatar_url });
    localStorage.setItem('taskflow_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('taskflow_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, demoLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

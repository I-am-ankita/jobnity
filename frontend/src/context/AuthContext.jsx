import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('jobnity_token');
    if (token) {
      getMe()
        .then((r) => setUser(r.data.user))
        .catch(() => localStorage.removeItem('jobnity_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login  = (token, userData) => { localStorage.setItem('jobnity_token', token); setUser(userData); };
  const logout = () => { localStorage.removeItem('jobnity_token'); setUser(null); };
  const updateUser = (u) => setUser(u);

  return <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

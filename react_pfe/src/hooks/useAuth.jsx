import React, { createContext, useContext, useEffect, useState } from 'react';
import service from '../api/service';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(!user && !!token);

  useEffect(() => {
    let mounted = true;
    if (token && !user) {
      (async () => {
        try {
          const { data } = await service.me();
          if (!mounted) return;
          setUser(data);
          localStorage.setItem('user', JSON.stringify(data));
        } catch (err) {
          // token may be invalid; clear it
          console.warn('Failed to fetch /me:', err?.message || err);
          setToken(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        } finally {
          if (mounted) setLoading(false);
        }
      })();
    } else {
      setLoading(false);
    }
    return () => { mounted = false; };
  }, [token, user]);

  const login = async (email, password) => {
    const resp = await service.login(email, password);
    const access = resp.data?.access;
    const refresh = resp.data?.refresh;
    if (access) {
      localStorage.setItem('token', access);
      if (refresh) localStorage.setItem('refresh', refresh);
      setToken(access);
      if (resp.data.user) {
        setUser(resp.data.user);
        localStorage.setItem('user', JSON.stringify(resp.data.user));
      }
    }
    return resp;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
  };

  const hasRole = (expected) => {
    if (!user) return false;
    if (Array.isArray(expected)) return expected.includes(user.type);
    return user.type === expected;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, hasRole }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

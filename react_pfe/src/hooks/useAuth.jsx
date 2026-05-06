import React, { createContext, useContext, useEffect, useState } from 'react';
import service from '../api/service';
import api, { updateAuthToken } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      console.log('DEBUG useAuth init: stored user =', stored ? 'PRESENT' : 'ABSENT');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      console.error('DEBUG useAuth init: error parsing user', e);
      return null;
    }
  });
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('token');
    console.log('DEBUG useAuth init: stored token =', stored ? 'PRESENT' : 'ABSENT');
    return stored;
  });
  const [loading, setLoading] = useState(!user && !!token);

  // Synchroniser le token avec Axios au démarrage
  useEffect(() => {
    console.log('DEBUG useAuth useEffect token:', token ? 'PRESENT' : 'ABSENT');
    updateAuthToken(token);
  }, [token]);

  // Vérifier le token au démarrage si on a un token mais pas d'utilisateur
  useEffect(() => {
    let mounted = true;
    console.log('DEBUG useAuth useEffect check token: token =', token ? 'PRESENT' : 'ABSENT', 'user =', user ? 'PRESENT' : 'ABSENT');

    if (token && !user) {
      console.log('DEBUG useAuth: fetching user data from /me/');
      (async () => {
        try {
          const { data } = await service.me();
          console.log('DEBUG useAuth: /me/ response =', data);
          if (!mounted) return;
          setUser(data);
          localStorage.setItem('user', JSON.stringify(data));
        } catch (err) {
          console.error('DEBUG useAuth: Failed to fetch /me:', err?.response?.data || err?.message || err);
          // Token invalide - nettoyer
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('refresh');
          updateAuthToken(null);
        } finally {
          if (mounted) setLoading(false);
        }
      })();
    } else {
      console.log('DEBUG useAuth: no token check needed');
      setLoading(false);
    }
    return () => { mounted = false; };
  }, [token, user]);

  const login = async (email, password) => {
    console.log('DEBUG useAuth login: starting login for', email);
    try {
      const resp = await service.login(email, password);
      console.log('DEBUG useAuth login: response =', resp.data);

      const access = resp.data?.access;
      const refresh = resp.data?.refresh;
      const userData = resp.data?.user;

      if (access) {
        console.log('DEBUG useAuth login: setting new token');
        // Nettoyer d'abord l'ancien état
        setToken(null);
        setUser(null);
        updateAuthToken(null);

        // Définir le nouveau token
        localStorage.setItem('token', access);
        if (refresh) localStorage.setItem('refresh', refresh);
        setToken(access);

        if (userData) {
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        }

        // Mettre à jour Axios avec le nouveau token
        updateAuthToken(access);

        console.log('DEBUG useAuth login: login successful');
      } else {
        console.error('DEBUG useAuth login: no access token in response');
      }
      return resp;
    } catch (error) {
      console.error('DEBUG useAuth login: login failed', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('DEBUG useAuth logout: starting logout');
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    updateAuthToken(null);
    console.log('DEBUG useAuth logout: logout complete');
  };

  const hasRole = (expected) => {
    if (!user) return false;
    if (Array.isArray(expected)) return expected.includes(user.type);
    return user.type === expected;
  };

  console.log('DEBUG useAuth render: user =', user ? user.type : 'NONE', 'token =', token ? 'PRESENT' : 'ABSENT', 'loading =', loading);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, hasRole }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

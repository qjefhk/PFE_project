import axios from 'axios';
import { API_BASE_URL } from '../config';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fonction pour définir l'Authorization header depuis localStorage
const setAuthHeaderFromStorage = () => {
  const token = localStorage.getItem('token');
  console.log('DEBUG axios setAuthHeaderFromStorage: token =', token ? 'PRESENT' : 'ABSENT');
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    console.log('DEBUG axios: Authorization header set');
  } else {
    delete api.defaults.headers.common.Authorization;
    console.log('DEBUG axios: Authorization header removed');
  }
};

// Initialiser l'header au chargement
setAuthHeaderFromStorage();

// Intercepteur de requête - UNIQUEMENT pour ajouter le token si pas déjà présent
api.interceptors.request.use(
  (config) => {
    console.log('DEBUG axios request interceptor: url =', config.url);
    console.log('DEBUG axios request interceptor: current Authorization =', config.headers.Authorization || 'NONE');
    console.log('DEBUG axios request interceptor: localStorage token =', localStorage.getItem('token') ? 'PRESENT' : 'ABSENT');

    // Ne pas écraser si déjà défini
    if (!config.headers.Authorization) {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('DEBUG axios: Added Authorization header from localStorage');
      }
    }
    return config;
  },
  (error) => {
    console.error('DEBUG axios request error:', error);
    return Promise.reject(error);
  }
);

// Intercepteur de réponse
api.interceptors.response.use(
  (response) => {
    console.log('DEBUG axios response success: status =', response.status, 'url =', response.config.url);
    return response;
  },
  (error) => {
    console.error('DEBUG axios response error:', error.response?.status, error.response?.data || error.message);

    if (error.response?.status === 401) {
      console.warn('DEBUG axios: 401 Unauthorized - clearing tokens');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('refresh');
      delete api.defaults.headers.common.Authorization;
      // Recharger la page pour forcer la déconnexion
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Fonction pour mettre à jour le token (appelée après login)
export const updateAuthToken = (token) => {
  console.log('DEBUG axios updateAuthToken: new token =', token ? 'PRESENT' : 'ABSENT');
  if (token) {
    localStorage.setItem('token', token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete api.defaults.headers.common.Authorization;
  }
};

export default api;


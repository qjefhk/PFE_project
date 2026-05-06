import api, { updateAuthToken } from './axios';

// Variable pour éviter les refresh simultanés
let isRefreshing = false;
let failedQueue = [];

// Fonction pour traiter la queue des requêtes en attente
const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Intercepteur pour gérer automatiquement le refresh du token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Si un refresh est déjà en cours, mettre en queue
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refresh');
      if (!refreshToken) {
        processQueue(error, null);
        return Promise.reject(error);
      }

      try {
        console.log('DEBUG service: attempting token refresh');
        const { data } = await api.post('token/refresh/', { refresh: refreshToken });
        const newToken = data.access;

        console.log('DEBUG service: token refresh successful');
        updateAuthToken(newToken);
        localStorage.setItem('token', newToken);

        // Traiter la queue avec le nouveau token
        processQueue(null, newToken);

        // Relancer la requête originale avec le nouveau token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('DEBUG service: token refresh failed', refreshError);
        processQueue(refreshError, null);
        // Nettoyer les tokens si refresh échoue
        localStorage.removeItem('token');
        localStorage.removeItem('refresh');
        localStorage.removeItem('user');
        updateAuthToken(null);
        window.location.href = '/auth';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Centralized API methods used across the app.
const service = {
  // Auth
  login: (email, password) => api.post('token/', { email, password }),
  refresh: (refreshToken) => api.post('token/refresh/', { refresh: refreshToken }),
  register: (payload) => api.post('register/', payload),

  // Offers
  getOffers: () => api.get('offres/'),
  getOffer: (id) => api.get(`offres/${id}/`),
  createOffer: (payload) => api.post('offres/', payload),
  getPrograms: () => api.get('programs/'),
  getFavorites: () => api.get('favorites/'),
  addFavorite: (payload) => api.post('favorites/', payload),
  // Notifications
  getNotifications: () => api.get('notifications/'),
  getNotification: (id) => api.get(`notifications/${id}/`),
  markNotificationAsRead: (id) => api.patch(`notifications/${id}/`, { is_read: true }),
  markAllNotificationsAsRead: () => api.post('notifications/mark_all_read/'),
  deleteNotification: (id) => api.delete(`notifications/${id}/`),
  clearAllNotifications: () => api.delete('notifications/clear_all/'),

  // Admin
  adminStatus: () => api.get('admin-status/'),

  // Users
  me: () => api.get('me/'),
};

export default service;

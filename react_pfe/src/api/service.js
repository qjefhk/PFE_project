import api from './axios';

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

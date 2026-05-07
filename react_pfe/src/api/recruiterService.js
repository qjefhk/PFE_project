import api from './axios';

const recruiterService = {
  getProfile: (id) => api.get(`utilisateurs/${id}/`),
  updateProfile: (id, payload) => api.patch(`utilisateurs/${id}/`, payload),
  getJobs: (id) => api.get(`utilisateurs/${id}/jobs/`),
  getCandidates: (id) => api.get(`utilisateurs/${id}/candidates/`),
  getAnalytics: (id) => api.get(`utilisateurs/${id}/analytics/`),
  getRecommendations: (id) => api.get(`utilisateurs/${id}/recommendations/`),
};

export default recruiterService;

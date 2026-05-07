import api from './axios';

const researcherService = {
  getProfile: (id) => api.get(`utilisateurs/${id}/`),
  updateProfile: (id, payload) => api.patch(`utilisateurs/${id}/`, payload),
  getPublications: (id) => api.get(`utilisateurs/${id}/publications/`),
  getProjects: (id) => api.get(`utilisateurs/${id}/projects/`),
  getCollaborations: (id) => api.get(`utilisateurs/${id}/collaborations/`),
  getRecommendations: (id) => api.get(`utilisateurs/${id}/recommendations/`),
};

export default researcherService;

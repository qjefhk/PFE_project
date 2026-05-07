import api from "./axios";

const studentService = {
  getProfile: (id) => api.get(`utilisateurs/${id}/`),
  updateProfile: (id, payload) => api.patch(`utilisateurs/${id}/`, payload),
  getApplications: (id) => api.get(`utilisateurs/${id}/applications/`),
  getCertifications: (id) => api.get(`utilisateurs/${id}/certifications/`),
  getRecommendations: (id) => api.get(`utilisateurs/${id}/recommendations/`),
  uploadCv: (id, formData) =>
    api.post(`utilisateurs/${id}/cv/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export default studentService;

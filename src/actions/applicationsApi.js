import api from './api'
export const applicationsApi = {
  create: (body) => api.post('/applications', body),
  getMine: () => api.get('/applications/me'),
  getByProject: (projectId) => api.get(`/projects/${projectId}/applications`),
  updateStatus: (id, status) => api.patch(`/applications/${id}`, { status }),
  cancel: (id) => api.delete(`/applications/${id}`),
}

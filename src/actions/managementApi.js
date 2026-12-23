import api from './api'
export const managementApi = {
  getMyProjects: () => api.get('/me/projects'),
  create: (body) => api.post('/projects', body),
  update: (id, body) => api.put(`/projects/${id}`, body),
  remove: (id) => api.delete(`/projects/${id}`),
  getMembers: (id) => api.get(`/projects/${id}/members`),
  removeMember: (id, userId) => api.delete(`/projects/${id}/members/${userId}`),
  getDashboard: () => api.get('/dashboard'),
}

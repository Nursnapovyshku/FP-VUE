import api from './api'
export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  getProjects: () => api.get('/admin/projects'),
  getStats: () => api.get('/admin/stats'),
  setBlocked: (id, isBlocked) => api.patch(`/admin/users/${id}/block`, { isBlocked }),
  deleteProject: (id) => api.delete(`/admin/projects/${id}`),
}

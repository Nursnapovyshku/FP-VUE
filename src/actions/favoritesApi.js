import api from './api'
export const favoritesApi = {
  getAll: () => (localStorage.getItem('token') ? api.get('/favorites') : Promise.resolve({ data: [] })),
  add: (projectId) => api.post('/favorites', { projectId }),
  remove: (projectId) => api.delete(`/favorites/${projectId}`),
}

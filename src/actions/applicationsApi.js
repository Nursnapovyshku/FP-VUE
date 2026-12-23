import api from './api'
export const applicationsApi = {
  create: (body) => api.post('/applications', body),
}

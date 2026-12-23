import { defineStore } from 'pinia'
import { projectsApi } from '../actions/projectsApi'
let latest = 0
export const useProjectsStore = defineStore('projects', {
  state: () => ({ projects: [], currentProject: null, loading: false, error: '' }),
  actions: {
    async load(request, key) {
      const id = ++latest // старый ответ не перезапишет новый
      this.loading = true
      this.error = ''
      try {
        const result = await request()
        if (id === latest) this[key] = result.data
      } catch (e) {
        if (id === latest) this.error = e.message
      } finally {
        if (id === latest) this.loading = false
      }
    },
    fetchProjects(params) { return this.load(() => projectsApi.getAll(params), 'projects') },
    fetchProjectById(projectId) {
      this.currentProject = null
      return this.load(() => projectsApi.getById(projectId), 'currentProject')
    },
  },
})

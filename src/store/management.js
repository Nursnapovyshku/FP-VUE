import { defineStore } from 'pinia'
import { managementApi } from '../actions/managementApi'
import { projectsApi } from '../actions/projectsApi'

export const useManagementStore = defineStore('management', {
  state: () => ({ myProjects: [], currentProject: null, members: [], loading: false, error: '' }),
  getters: {
    openProjects: (s) => s.myProjects.filter((p) => p.status === 'open').length,
    pendingApplications: (s) => s.myProjects.reduce((sum, p) => sum + p.pendingApplications, 0),
  },
  actions: {
    async load(request, key) {
      this.loading = true
      this.error = ''
      try { this[key] = (await request()).data }
      catch (e) { this.error = e.message }
      finally { this.loading = false }
    },
    fetchMyProjects() { return this.load(managementApi.getMyProjects, 'myProjects') },
    fetchProject(id) {
      this.currentProject = null
      return this.load(() => projectsApi.getById(id), 'currentProject')
    },
    fetchMembers(id) { return this.load(() => managementApi.getMembers(id), 'members') },
    async createProject(form) { return (await managementApi.create(form)).data },
    async updateProject(id, form) { this.currentProject = (await managementApi.update(id, form)).data },
    async deleteProject(id) {
      await managementApi.remove(id)
      this.myProjects = this.myProjects.filter((p) => p.id !== id)
    },
    async removeMember(id, userId) {
      await managementApi.removeMember(id, userId)
      this.members = this.members.filter((m) => m.id !== userId)
      if (this.currentProject) this.currentProject.currentMembers--
    },
  },
})

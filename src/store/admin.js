import { defineStore } from 'pinia'
import { adminApi } from '../actions/adminApi'

export const useAdminStore = defineStore('admin', {
  state: () => ({ users: [], projects: [], statistics: null, loading: false, error: '' }),
  actions: {
    async load(request, key) {
      try { this[key] = (await request()).data }
      catch (e) { this.error = e.message }
    },
    fetchUsers() { return this.load(adminApi.getUsers, 'users') },
    fetchProjects() { return this.load(adminApi.getProjects, 'projects') },
    fetchStatistics() { return this.load(adminApi.getStats, 'statistics') },
    async fetchAll() {
      this.loading = true
      this.error = ''
      await Promise.all([this.fetchUsers(), this.fetchProjects(), this.fetchStatistics()])
      this.loading = false
    },
    async toggleUserBlock(user) {
      const { data } = await adminApi.setBlocked(user.id, !user.isBlocked)
      this.users.find((u) => u.id === user.id).isBlocked = data.isBlocked
      await this.fetchStatistics()
    },
    async deleteProject(id) {
      await adminApi.deleteProject(id)
      this.projects = this.projects.filter((p) => p.id !== id)
      await this.fetchStatistics()
    },
  },
})

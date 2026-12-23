import { defineStore } from 'pinia'
import { applicationsApi } from '../actions/applicationsApi'

export const useApplicationsStore = defineStore('applications', {
  state: () => ({ applications: [], incomingApplications: [], loading: false, error: '' }),
  actions: {
    async load(request, key) {
      this.loading = true
      this.error = ''
      this[key] = []
      try { this[key] = (await request()).data }
      catch (e) { this.error = e.message }
      finally { this.loading = false }
    },
    fetchMyApplications() { return this.load(applicationsApi.getMine, 'applications') },
    fetchIncomingApplications(projectId) { return this.load(() => applicationsApi.getByProject(projectId), 'incomingApplications') },
    async setStatus(id, status) {
      await applicationsApi.updateStatus(id, status)
      this.incomingApplications.find((a) => a.id === id).status = status
    },
    acceptApplication(id) { return this.setStatus(id, 'accepted') },
    rejectApplication(id) { return this.setStatus(id, 'rejected') },
    async cancelApplication(id) {
      await applicationsApi.cancel(id)
      this.applications.find((a) => a.id === id).status = 'cancelled'
    },
  },
})

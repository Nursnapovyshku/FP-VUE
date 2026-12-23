import { defineStore } from 'pinia'
import { usersApi } from '../actions/usersApi'
import { authApi } from '../actions/authApi'

export const useAuthStore = defineStore('auth', {
  state: () => ({ token: localStorage.getItem('token'), user: null, loading: false, error: '' }),
  getters: {
    isAuthenticated: (s) => !!s.token,
    role: (s) => s.user?.role,
    isAdmin: (s) => s.user?.role === 'admin',
    isOwner: (s) => s.user?.role === 'owner',
    userSkills: (s) => s.user?.skills || []
  },
  actions: {
    async submit(method, form) {
      this.loading = true
      this.error = ''
      try {
        const { data } = await authApi[method](form)
        this.token = data.token
        this.user = data.user
        localStorage.setItem('token', data.token)
        return true
      } catch (e) {
        this.error = e.message
        return false
      } finally {
        this.loading = false
      }
    },
    login(form) { return this.submit('login', form) },
    register(form) { return this.submit('register', form) },
    async fetchCurrentUser() {
      this.loading = true
      try { this.user = (await authApi.me()).data }
      catch (e) { this.error = e.message; this.logout() }
      finally { this.loading = false }
    },
    async updateProfile(form) {
      this.user = (await usersApi.updateMe(form)).data
    },
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
    }
  }
})

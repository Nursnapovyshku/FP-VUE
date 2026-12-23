import { defineStore } from 'pinia'
import { favoritesApi } from '../actions/favoritesApi'
export const useFavoritesStore = defineStore('favorites', {
  state: () => ({ ids: [], error: '' }),
  getters: { isFavorite: (s) => (id) => s.ids.includes(id) },
  actions: {
    async fetchFavorites() {
      try {
        const result = await favoritesApi.getAll()
        this.ids = result.data.map((f) => f.projectId ?? f.id)
      } catch (e) { this.error = e.message }
    },
    async toggleFavorite(id) {
      try {
        if (this.isFavorite(id)) {
          await favoritesApi.remove(id)
          this.ids = this.ids.filter((x) => x !== id)
        } else {
          await favoritesApi.add(id)
          this.ids.push(id)
        }
      } catch (e) { this.error = e.message }
    },
  },
})

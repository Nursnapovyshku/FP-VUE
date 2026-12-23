import { useRoute } from 'vue-router'
import { reactive, computed, watch } from 'vue'
import { useProjectsStore } from '../store/projects'
import { useAuthStore } from '../store/auth'
import { calculateMatch } from './useMatching'
const empty = { search: '', category: undefined, type: undefined, status: undefined, skill: undefined }
export function useFilters() {
  const store = useProjectsStore()
  const auth = useAuthStore()
  const filters = reactive({ ...empty, category: useRoute().query.category, sort: 'newest' })
  const load = () => store.fetchProjects({ ...filters })
  watch(filters, load, { immediate: true })
  const match = (p) => calculateMatch(auth.user?.skills, p.requiredSkills).percentage
  const free = (p) => p.maxMembers - p.currentMembers
  const sorters = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    match: (a, b) => match(b) - match(a),
    positions: (a, b) => free(b) - free(a),
  }
  const sorted = computed(() => [...store.projects].sort(sorters[filters.sort]))
  const reset = () => Object.assign(filters, empty, { sort: 'newest' })
  return { filters, sorted, reset, load }
}


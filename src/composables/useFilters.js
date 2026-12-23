import { useRoute } from 'vue-router'
import { reactive, ref, computed, watch, onScopeDispose } from 'vue'
import { useProjectsStore } from '../store/projects'
import { useAuthStore } from '../store/auth'
import { calculateMatch } from './useMatching'
const empty = { search: '', category: undefined, type: undefined, status: undefined, skill: undefined }
const SEARCH_DELAY = 400
export const PAGE_SIZE = 12
export function useFilters() {
  const store = useProjectsStore()
  const auth = useAuthStore()
  const filters = reactive({ ...empty, category: useRoute().query.category, sort: 'newest' })
  const page = ref(1)
  let timer
  const load = () => {
    clearTimeout(timer)
    page.value = 1
    const { sort, ...params } = filters
    return store.fetchProjects(params)
  }
  watch(() => filters.search, () => {
    clearTimeout(timer)
    timer = setTimeout(load, SEARCH_DELAY)
  })
  watch(() => [filters.category, filters.type, filters.status, filters.skill], load, { immediate: true })
  watch(() => filters.sort, () => { page.value = 1 })
  onScopeDispose(() => clearTimeout(timer))
  const match = (p) => calculateMatch(auth.user?.skills, p.requiredSkills).percentage
  const free = (p) => p.maxMembers - p.currentMembers
  const sorters = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    match: (a, b) => match(b) - match(a),
    positions: (a, b) => free(b) - free(a),
  }
  const sorted = computed(() => [...store.projects].sort(sorters[filters.sort]))
  const visible = computed(() => sorted.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
  const reset = () => Object.assign(filters, empty, { sort: 'newest' })
  return { filters, page, sorted, visible, reset, load }
}

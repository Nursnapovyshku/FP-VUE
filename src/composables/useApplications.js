import { ref, computed } from 'vue'
import { useApplicationsStore } from '../store/applications'

export const applicationStatuses = ['pending', 'accepted', 'rejected', 'cancelled']
export function useApplications() {
  const store = useApplicationsStore()
  const filter = ref('all')
  const filtered = computed(() => store.applications.filter((a) => filter.value === 'all' || a.status === filter.value))
  return { store, filter, filtered }
}

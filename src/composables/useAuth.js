import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()
  const logout = () => { store.logout(); router.push('/login') }
  return { ...storeToRefs(store), store, logout }
}

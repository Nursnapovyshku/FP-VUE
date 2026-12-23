import { ref } from 'vue'
export function useRequest(fn) {
  const data = ref(null), loading = ref(false), error = ref('')
  async function run(...args) {
    loading.value = true
    error.value = ''
    try { data.value = (await fn(...args)).data; return true }
    catch (e) { error.value = e.message; return false }
    finally { loading.value = false }
  }
  return { data, loading, error, run }
}

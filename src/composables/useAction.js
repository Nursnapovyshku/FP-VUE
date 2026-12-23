import { ref } from 'vue'
import { message } from 'ant-design-vue'
export function useAction() {
  const busy = ref(false)
  async function act(request, success) {
    if (busy.value) return false
    busy.value = true
    try { await request(); message.success(success); return true }
    catch (e) { message.error(e.message); return false }
    finally { busy.value = false }
  }
  return { busy, act }
}

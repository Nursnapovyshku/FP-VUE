<script setup>
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import { applicationsApi } from '../../actions/applicationsApi'
const props = defineProps({ open: Boolean, project: { type: Object, required: true }, applicant: String })
const emit = defineEmits(['update:open', 'applied'])
const text = ref('')
const sending = ref(false)
const valid = computed(() => text.value.trim().length >= 10 && text.value.length <= 500)
async function send() {
  sending.value = true
  try {
    await applicationsApi.create({ projectId: props.project.id, message: text.value.trim() })
    message.success('Application sent')
    text.value = ''
    emit('applied')
    emit('update:open', false)
  } catch (e) { message.error(e.message) } finally { sending.value = false }
}
</script>
<template>
  <a-modal :open="open" :title="`Apply to ${project.title}`" ok-text="Send application" :confirm-loading="sending"
    :ok-button-props="{ disabled: !valid }" @ok="send" @cancel="emit('update:open', false)">
    <p>Applicant: {{ applicant }}</p>
    <a-textarea v-model:value="text" :rows="4" :maxlength="500" show-count placeholder="Why do you want to join? At least 10 characters" />
  </a-modal>
</template>

<script setup>
import { reactive, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useAuth } from '../composables/useAuth'
import { useRequest } from '../composables/useRequest'
import PageLayout from '../components/common/PageLayout.vue'

const { store, user } = useAuth()
const form = reactive({ name: '', bio: '', university: '', location: '', github: '', skills: [], interests: [] })
const fields = ['name', 'bio', 'university', 'location', 'github']
const options = ['Vue.js','React','JavaScript','TypeScript','HTML','CSS','Node.js','Python','Java','Spring Boot','SQL','Git','Figma','UI/UX','Flutter','Marketing','Project Management'].map((value) => ({ value }))
watch(user, (u) => u && Object.keys(form).forEach((k) => (form[k] = u[k])), { immediate: true })

const { loading, error, run } = useRequest(async () => ({ data: await store.updateProfile(form) }))
async function save() { if (await run()) message.success('Profile saved') }
</script>
<template>
  <PageLayout title="My profile" :description="`${user?.email} · ${user?.role}`">
    <a-alert v-if="error" type="error" :message="error" />
    <a-form :model="form" layout="vertical" @finish="save">
      <a-form-item v-for="f in fields" :key="f" :label="f" :name="f" :rules="f === 'name' ? [{ required: true, min: 2, message: 'At least 2 characters' }] : []">
        <a-input v-model:value="form[f]" />
      </a-form-item>
      <a-form-item label="Skills"><a-select v-model:value="form.skills" mode="multiple" :options="options" /></a-form-item>
      <a-form-item label="Interests"><a-select v-model:value="form.interests" mode="tags" /></a-form-item>
      <a-button type="primary" html-type="submit" :loading="loading">Save changes</a-button>
    </a-form>
  </PageLayout>
</template>

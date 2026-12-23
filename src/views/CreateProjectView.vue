<script setup>
import { useRouter } from 'vue-router'
import { useManagementStore } from '../store/management'
import { useAction } from '../composables/useAction'
import PageLayout from '../components/common/PageLayout.vue'
import ProjectForm from '../components/management/ProjectForm.vue'
const router = useRouter()
const store = useManagementStore()
const { busy, act } = useAction()
async function create(form) {
  if (await act(() => store.createProject(form), 'Project created')) router.push('/my-projects')
}
</script>
<template>
  <PageLayout title="Create project">
    <ProjectForm submit-text="Create project" :loading="busy" @submit="create" @cancel="router.push('/my-projects')" />
  </PageLayout>
</template>

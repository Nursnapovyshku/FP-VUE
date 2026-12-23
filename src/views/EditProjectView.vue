<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useManagementStore } from '../store/management'
import { useAuthStore } from '../store/auth'
import { useAction } from '../composables/useAction'
import PageLayout from '../components/common/PageLayout.vue'
import StateView from '../components/common/StateView.vue'
import ProjectForm from '../components/management/ProjectForm.vue'
const id = Number(useRoute().params.id)
const router = useRouter()
const store = useManagementStore()
const auth = useAuthStore()
const { busy, act } = useAction()
const project = computed(() => store.currentProject)
const load = () => store.fetchProject(id)
async function save(form) {
  if (await act(() => store.updateProject(id, form), 'Project saved')) router.push('/my-projects')
}
onMounted(load)
</script>
<template>
  <PageLayout title="Edit project">
    <StateView :loading="store.loading" :error="store.error" @retry="load">
      <template v-if="project">
        <a-alert v-if="project.ownerId !== auth.user?.id" type="error" message="This is not your project" />
        <ProjectForm v-else :project="project" submit-text="Save changes" :loading="busy" @submit="save" @cancel="router.push('/my-projects')" />
      </template>
    </StateView>
  </PageLayout>
</template>

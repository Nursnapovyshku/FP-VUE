<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useManagementStore } from '../store/management'
import { useApplicationsStore } from '../store/applications'
import { useAuthStore } from '../store/auth'
import { useAction } from '../composables/useAction'
import PageLayout from '../components/common/PageLayout.vue'
import ProjectManagementCard from '../components/management/ProjectManagementCard.vue'
import ApplicationsTable from '../components/management/ApplicationsTable.vue'
import TeamMembersTable from '../components/management/TeamMembersTable.vue'
import ConfirmModal from '../components/management/ConfirmModal.vue'
const id = Number(useRoute().params.id)
const router = useRouter()
const store = useManagementStore()
const applications = useApplicationsStore()
const auth = useAuthStore()
const { busy, act } = useAction()
const confirm = ref(null)
const project = computed(() => store.currentProject)
const isMine = computed(() => project.value?.ownerId === auth.user?.id)
const isFull = computed(() => project.value.currentMembers >= project.value.maxMembers)
const error = computed(() => store.error || applications.error || (project.value && !isMine.value ? 'This is not your project' : ''))

async function load() {
  await store.fetchProject(id)
  if (isMine.value) await Promise.all([store.fetchMembers(id), applications.fetchIncomingApplications(id)])
}
async function accept(application) {
  const accepted = await act(() => applications.acceptApplication(application.id), 'Application accepted')
  if (!accepted) return
  project.value.currentMembers++
  await store.fetchMembers(id)
}
const reject = (application) => act(() => applications.rejectApplication(application.id), 'Application rejected')
const save = (changes) => act(() => store.updateProject(id, { ...project.value, ...changes }), 'Project saved')

function askRemoveMember(member) {
  confirm.value = {
    title: 'Remove member', okText: 'Remove', text: `Remove ${member.name} from the team?`,
    run: async () => {
      if (!await act(() => store.removeMember(id, member.id), 'Member removed')) return false
      await applications.fetchIncomingApplications(id)
      return true
    },
  }
}
function askDelete() {
  confirm.value = {
    title: 'Delete project', okText: 'Delete', text: `Delete "${project.value.title}" with its applications and team? This cannot be undone.`,
    run: async () => {
      if (!await act(() => store.deleteProject(id), 'Project deleted')) return false
      router.push('/my-projects')
      return true
    },
  }
}
async function runConfirmed() { if (await confirm.value.run()) confirm.value = null }
onMounted(load)
</script>
<template>
  <PageLayout title="Manage project">
    <template #actions><a-button style="margin-bottom: 16px" @click="router.push('/my-projects')">Back to my projects</a-button></template>
    <a-alert v-if="error" type="error" :message="error"><template #action><a-button @click="load">Retry</a-button></template></a-alert>
    <a-skeleton v-else-if="!project" active />
    <a-tabs v-else>
      <a-tab-pane key="overview" tab="Overview">
        <ProjectManagementCard :project="project" :applications-count="applications.incomingApplications.length">
          <template #actions><a-button @click="router.push(`/projects/${id}`)">View public page</a-button></template>
        </ProjectManagementCard>
      </a-tab-pane>
      <a-tab-pane key="applications" tab="Applications">
        <a-alert v-if="isFull" type="info" message="The team is full, new members cannot be accepted" style="margin-bottom: 16px" />
        <ApplicationsTable :applications="applications.incomingApplications" :loading="applications.loading || busy" :full="isFull"
          @accept="accept" @reject="reject" @view-profile="router.push(`/users/${$event}`)" />
      </a-tab-pane>
      <a-tab-pane key="members" tab="Team members">
        <TeamMembersTable :members="store.members" :loading="store.loading" @remove="askRemoveMember" />
      </a-tab-pane>
      <a-tab-pane key="settings" tab="Settings">
        <a-space wrap>
          <a-button v-if="project.status !== 'open'" :loading="busy" @click="save({ status: 'open' })">Open project</a-button>
          <a-button v-if="project.status === 'open'" :loading="busy" @click="save({ status: 'closed' })">Close applications</a-button>
          <a-button v-if="project.status !== 'completed'" :loading="busy" @click="save({ status: 'completed' })">Mark as completed</a-button>
          <a-button @click="router.push(`/projects/${id}/edit`)">Edit project</a-button>
          <a-button danger @click="askDelete">Delete project</a-button>
        </a-space>
      </a-tab-pane>
    </a-tabs>
    <ConfirmModal :open="!!confirm" :title="confirm?.title" :ok-text="confirm?.okText" :loading="busy" @update:open="confirm = null" @confirm="runConfirmed">
      {{ confirm?.text }}
    </ConfirmModal>
  </PageLayout>
</template>

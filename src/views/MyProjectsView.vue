<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useManagementStore } from '../store/management'
import { useAction } from '../composables/useAction'
import { formatDate } from '../composables/formatDate'
import PageLayout from '../components/common/PageLayout.vue'
import BaseTable from '../components/common/BaseTable.vue'
import StatisticsCard from '../components/management/StatisticsCard.vue'
import StatusBadge from '../components/management/StatusBadge.vue'
import ConfirmModal from '../components/management/ConfirmModal.vue'
const router = useRouter()
const store = useManagementStore()
const { busy, act } = useAction()
const deleting = ref(null)
const stats = computed(() => [['Total projects', store.myProjects.length], ['Open projects', store.openProjects], ['Pending applications', store.pendingApplications]])
const columns = [
  { title: 'Title', dataIndex: 'title', key: 'title' }, { title: 'Category', dataIndex: 'category', key: 'category' },
  { title: 'Status', key: 'status' }, { title: 'Team', key: 'team' },
  { title: 'Pending', dataIndex: 'pendingApplications', key: 'pending' }, { title: 'Created', key: 'date' }, { title: 'Actions', key: 'actions' },
]
async function remove() {
  if (await act(() => store.deleteProject(deleting.value.id), 'Project deleted')) deleting.value = null
}
onMounted(store.fetchMyProjects)
</script>
<template>
  <PageLayout title="My projects">
    <template #actions><a-button type="primary" style="margin-bottom: 16px" @click="router.push('/projects/create')">Create project</a-button></template>
    <a-alert v-if="store.error" type="error" :message="store.error"><template #action><a-button @click="store.fetchMyProjects">Retry</a-button></template></a-alert>
    <template v-else>
      <StatisticsCard :items="stats" />
      <BaseTable :columns="columns" :data-source="store.myProjects" :loading="store.loading" :scroll="{ x: 900 }">
        <template #bodyCell="{ column, record }">
          <StatusBadge v-if="column.key === 'status'" :status="record.status" />
          <template v-else-if="column.key === 'team'">{{ record.currentMembers }}/{{ record.maxMembers }}</template>
          <template v-else-if="column.key === 'date'">{{ formatDate(record.createdAt) }}</template>
          <a-space v-else-if="column.key === 'actions'">
            <a-button size="small" @click="router.push(`/projects/${record.id}`)">View</a-button>
            <a-button size="small" @click="router.push(`/projects/${record.id}/edit`)">Edit</a-button>
            <a-button size="small" type="primary" @click="router.push(`/projects/${record.id}/manage`)">Manage</a-button>
            <a-button size="small" danger @click="deleting = record">Delete</a-button>
          </a-space>
        </template>
      </BaseTable>
    </template>
    <ConfirmModal :open="!!deleting" title="Delete project" :loading="busy" @update:open="deleting = null" @confirm="remove">
      Delete "{{ deleting?.title }}" with its applications and team? This cannot be undone.
    </ConfirmModal>
  </PageLayout>
</template>

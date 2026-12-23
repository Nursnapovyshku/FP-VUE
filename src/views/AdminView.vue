<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '../store/admin'
import { useAction } from '../composables/useAction'
import { formatDate } from '../composables/formatDate'
import PageLayout from '../components/common/PageLayout.vue'
import StateView from '../components/common/StateView.vue'
import BaseTable from '../components/common/BaseTable.vue'
import StatusBadge from '../components/management/StatusBadge.vue'
import StatisticsCard from '../components/management/StatisticsCard.vue'
import StatusDistribution from '../components/management/StatusDistribution.vue'
import ConfirmModal from '../components/management/ConfirmModal.vue'
const store = useAdminStore()
const { busy, act } = useAction()
const search = ref('')
const role = ref('')
const deleting = ref(null)
const roles = [{ value: '', label: 'All roles' }, ...['participant', 'owner', 'admin'].map((value) => ({ value, label: value }))]
const users = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q) && (!role.value || u.role === role.value))
})
const stats = computed(() => {
  const s = store.statistics
  return [['Total users', s.totalUsers], ['Blocked users', s.blockedUsers], ['Total projects', s.totalProjects], ['Active projects', s.activeProjects], ['Total applications', s.totalApplications]]
})
const field = (title, dataIndex) => ({ title, dataIndex, key: dataIndex })
const userColumns = [field('ID', 'id'), field('Name', 'name'), field('Email', 'email'), field('Role', 'role'), { title: 'Status', key: 'status' }, { title: 'Registered', key: 'date' }, { title: 'Actions', key: 'actions' }]
const projectColumns = [field('Title', 'title'), { title: 'Owner', key: 'owner' }, field('Category', 'category'), { title: 'Status', key: 'status' }, { title: 'Members', key: 'members' }, { title: 'Created', key: 'date' }, { title: 'Actions', key: 'actions' }]
const toggle = (user) => act(() => store.toggleUserBlock(user), user.isBlocked ? 'User unblocked' : 'User blocked')
async function remove() {
  if (await act(() => store.deleteProject(deleting.value.id), 'Project deleted')) deleting.value = null
}
onMounted(store.fetchAll)
</script>
<template>
  <PageLayout title="Admin panel">
    <StateView :loading="store.loading" :error="store.error" @retry="store.fetchAll">
      <a-tabs>
        <a-tab-pane key="users" tab="Users">
          <a-space wrap style="margin-bottom: 16px">
            <a-input v-model:value="search" placeholder="Name or email" allow-clear />
            <a-select v-model:value="role" :options="roles" style="width: 160px" />
          </a-space>
          <BaseTable :columns="userColumns" :data-source="users" :scroll="{ x: 900 }">
            <template #bodyCell="{ column, record }">
              <StatusBadge v-if="column.key === 'status'" :status="record.isBlocked ? 'blocked' : 'active'" />
              <template v-else-if="column.key === 'date'">{{ formatDate(record.createdAt) }}</template>
              <template v-else-if="column.key === 'actions'">
                <a-button v-if="record.role !== 'admin'" size="small" :danger="!record.isBlocked" :disabled="busy" @click="toggle(record)">{{ record.isBlocked ? 'Unblock' : 'Block' }}</a-button>
              </template>
            </template>
          </BaseTable>
        </a-tab-pane>
        <a-tab-pane key="projects" tab="Projects">
          <BaseTable :columns="projectColumns" :data-source="store.projects" :scroll="{ x: 900 }">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'owner'">{{ record.owner.name }}</template>
              <StatusBadge v-else-if="column.key === 'status'" :status="record.status" />
              <template v-else-if="column.key === 'members'">{{ record.currentMembers }}/{{ record.maxMembers }}</template>
              <template v-else-if="column.key === 'date'">{{ formatDate(record.createdAt) }}</template>
              <a-button v-else-if="column.key === 'actions'" size="small" danger @click="deleting = record">Delete</a-button>
            </template>
          </BaseTable>
        </a-tab-pane>
        <a-tab-pane key="statistics" tab="Statistics">
          <template v-if="store.statistics">
            <StatisticsCard :items="stats" />
            <a-row :gutter="[16, 16]">
              <a-col :xs="24" :md="12"><StatusDistribution title="Project statuses" :items="store.statistics.projectStatuses" /></a-col>
              <a-col :xs="24" :md="12"><StatusDistribution title="User roles" :items="store.statistics.userRoles" /></a-col>
            </a-row>
          </template>
        </a-tab-pane>
      </a-tabs>
    </StateView>
    <ConfirmModal :open="!!deleting" title="Delete project" :loading="busy" @update:open="deleting = null" @confirm="remove">
      Delete "{{ deleting?.title }}" with its applications and team? This cannot be undone.
    </ConfirmModal>
  </PageLayout>
</template>

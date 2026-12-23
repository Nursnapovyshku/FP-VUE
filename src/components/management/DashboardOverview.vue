<script setup>
import { computed } from 'vue'
import BaseCard from '../common/BaseCard.vue'
import BaseTable from '../common/BaseTable.vue'
import StatisticsCard from './StatisticsCard.vue'
import StatusDistribution from './StatusDistribution.vue'
import StatusBadge from './StatusBadge.vue'
import { formatDate } from '../../composables/formatDate'
const props = defineProps({ user: { type: Object, required: true }, dashboard: { type: Object, required: true } })
const label = (key) => key.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`).replace(/^./, (c) => c.toUpperCase())
const stats = computed(() => Object.entries(props.dashboard.stats).map(([key, value]) => [label(key), value]))
const columns = computed(() => [
  { title: 'Project', dataIndex: 'projectTitle', key: 'project' },
  ...(props.user.role === 'owner' ? [{ title: 'Applicant', dataIndex: 'applicantName', key: 'applicant' }] : []),
  { title: 'Date', key: 'date' }, { title: 'Status', key: 'status' },
])
</script>
<template>
  <StatisticsCard :items="stats" />
  <a-row :gutter="[16, 16]">
    <a-col v-if="dashboard.recentApplications" :xs="24" :lg="14">
      <BaseCard>
        <template #header>Recent applications</template>
        <BaseTable :columns="columns" :data-source="dashboard.recentApplications" :pagination="false" :scroll="{ x: 450 }">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'date'">{{ formatDate(record.createdAt) }}</template>
            <StatusBadge v-else-if="column.key === 'status'" :status="record.status" />
          </template>
        </BaseTable>
      </BaseCard>
    </a-col>
    <a-col v-if="dashboard.projectStatuses" :xs="24" :lg="10">
      <StatusDistribution title="Project statuses" :items="dashboard.projectStatuses" />
    </a-col>
    <a-col v-if="dashboard.teams" :xs="24" :lg="10">
      <BaseCard>
        <template #header>My teams ({{ dashboard.teams.length }})</template>
        <a-empty v-if="!dashboard.teams.length" description="You are not in a team yet" />
        <p v-for="t in dashboard.teams" :key="t.id"><RouterLink :to="`/projects/${t.id}`">{{ t.title }}</RouterLink> <StatusBadge :status="t.status" /></p>
      </BaseCard>
      <BaseCard style="margin-top: 16px">
        <template #header>My profile</template>
        <p>{{ user.name }}<span v-if="user.university">, {{ user.university }}</span></p>
        <p v-if="user.skills.length"><a-tag v-for="s in user.skills" :key="s">{{ s }}</a-tag></p>
        <p v-else>Add skills to your profile to see project matches</p>
        <RouterLink to="/profile">Edit profile</RouterLink>
      </BaseCard>
    </a-col>
  </a-row>
</template>

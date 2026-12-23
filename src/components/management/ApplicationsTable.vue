<script setup>
import BaseTable from '../common/BaseTable.vue'
import StatusBadge from './StatusBadge.vue'
import { formatDate } from '../../composables/formatDate'
defineProps({ applications: { type: Array, required: true }, loading: Boolean, full: Boolean })
defineEmits(['accept', 'reject', 'view-profile'])
const columns = [
  { title: 'Applicant', key: 'applicant' }, { title: 'Skills', key: 'skills' }, { title: 'Message', dataIndex: 'message', key: 'message' },
  { title: 'Date', key: 'date' }, { title: 'Status', key: 'status' }, { title: 'Actions', key: 'actions' },
]
</script>
<template>
  <BaseTable :columns="columns" :data-source="applications" :loading="loading" :scroll="{ x: 900 }">
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'applicant'"><a-avatar>{{ record.applicant.name[0] }}</a-avatar> {{ record.applicant.name }}</template>
      <template v-else-if="column.key === 'skills'"><a-tag v-for="s in record.applicant.skills" :key="s">{{ s }}</a-tag></template>
      <template v-else-if="column.key === 'date'">{{ formatDate(record.createdAt) }}</template>
      <StatusBadge v-else-if="column.key === 'status'" :status="record.status" />
      <a-space v-else-if="column.key === 'actions'">
        <template v-if="record.status === 'pending'">
          <a-button type="primary" size="small" :disabled="full" @click="$emit('accept', record)">Accept</a-button>
          <a-button danger size="small" @click="$emit('reject', record)">Reject</a-button>
        </template>
        <a-button size="small" @click="$emit('view-profile', record.applicant.id)">View profile</a-button>
      </a-space>
    </template>
  </BaseTable>
</template>

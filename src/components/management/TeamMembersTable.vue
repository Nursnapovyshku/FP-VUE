<script setup>
import BaseTable from '../common/BaseTable.vue'
import { formatDate } from '../../composables/formatDate'
defineProps({ members: { type: Array, required: true }, loading: Boolean })
defineEmits(['remove'])
const columns = [
  { title: 'Name', key: 'name' }, { title: 'Skills', key: 'skills' }, { title: 'Joined', key: 'date' },
  { title: 'Role', dataIndex: 'role', key: 'role' }, { title: 'Actions', key: 'actions' },
]
</script>
<template>
  <BaseTable :columns="columns" :data-source="members" :loading="loading" :scroll="{ x: 700 }">
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'name'"><a-avatar>{{ record.name[0] }}</a-avatar> {{ record.name }}</template>
      <template v-else-if="column.key === 'skills'"><a-tag v-for="s in record.skills" :key="s">{{ s }}</a-tag></template>
      <template v-else-if="column.key === 'date'">{{ formatDate(record.joinedAt) }}</template>
      <template v-else-if="column.key === 'actions'">
        <a-button v-if="record.role !== 'Owner'" danger size="small" @click="$emit('remove', record)">Remove</a-button>
      </template>
    </template>
  </BaseTable>
</template>

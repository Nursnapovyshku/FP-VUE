<script setup>
import BaseCard from '../common/BaseCard.vue'
import StatusBadge from './StatusBadge.vue'
import { formatDate } from '../../composables/formatDate'
defineProps({ application: { type: Object, required: true } })
defineEmits(['view', 'cancel'])
</script>
<template>
  <BaseCard>
    <template #header>{{ application.projectTitle }} <StatusBadge :status="application.status" /></template>
    <p>Owner: {{ application.ownerName }}</p>
    <p>Sent: {{ formatDate(application.createdAt) }}</p>
    <p style="overflow-wrap: anywhere">{{ application.message }}</p>
    <template #footer>
      <a-space wrap>
        <a-button @click="$emit('view', application.projectId)">View project</a-button>
        <a-button v-if="application.status === 'pending'" danger @click="$emit('cancel', application)">Cancel application</a-button>
      </a-space>
    </template>
  </BaseCard>
</template>

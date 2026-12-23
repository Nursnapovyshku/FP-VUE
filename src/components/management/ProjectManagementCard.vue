<script setup>
import BaseCard from '../common/BaseCard.vue'
import StatusBadge from './StatusBadge.vue'
defineProps({ project: { type: Object, required: true }, applicationsCount: { type: Number, default: 0 } })
</script>
<template>
  <BaseCard>
    <template #header>{{ project.title }} <StatusBadge :status="project.status" /></template>
    <img v-if="project.image" :src="project.image" alt="Project cover" style="max-width: 100%; max-height: 240px; border-radius: 12px; margin-bottom: 16px" />
    <p>{{ project.description }}</p>
    <p>Team size: {{ project.currentMembers }}/{{ project.maxMembers }}</p>
    <p>Available positions: {{ project.maxMembers - project.currentMembers }}</p>
    <p>Applications: {{ applicationsCount }}</p>
    <template #footer><slot name="actions" /></template>
  </BaseCard>
</template>

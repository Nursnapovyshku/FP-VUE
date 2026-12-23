<script setup>
import { computed } from 'vue'
import BaseCard from '../common/BaseCard.vue'
const props = defineProps({ title: String, items: { type: Array, required: true } })
const total = computed(() => props.items.reduce((sum, i) => sum + i.count, 0))
</script>
<template>
  <BaseCard>
    <template #header>{{ title }}</template>
    <div v-for="i in items" :key="i.status">
      {{ i.status }}: {{ i.count }}
      <a-progress :percent="total ? Math.round((i.count / total) * 100) : 0" status="normal" />
    </div>
  </BaseCard>
</template>

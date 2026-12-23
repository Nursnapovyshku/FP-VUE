<script setup>
import BaseCard from '../common/BaseCard.vue'
defineProps({ user: { type: Object, required: true } })
defineEmits(['view-profile'])
</script>
<template>
  <BaseCard>
    <template #header><a-avatar>{{ user.name[0] }}</a-avatar> {{ user.name }}</template>
    <p>{{ user.role }} {{ user.university }}</p>
    <a-tag v-for="s in user.skills" :key="s">{{ s }}</a-tag>
    <template #footer><a-button @click="$emit('view-profile', user.id)">View profile</a-button></template>
  </BaseCard>
</template>

<script setup>
import BaseModal from '../common/BaseModal.vue'
defineProps({ open: Boolean, title: String, okText: { type: String, default: 'Delete' }, loading: Boolean })
defineEmits(['update:open', 'confirm'])
</script>
<template>
  <BaseModal :open="open" :ok-text="okText" :confirm-loading="loading" :ok-button-props="{ danger: true }"
    @update:open="$emit('update:open', $event)" @confirm="$emit('confirm')">
    <template #title>{{ title }}</template>
    <slot />
  </BaseModal>
</template>

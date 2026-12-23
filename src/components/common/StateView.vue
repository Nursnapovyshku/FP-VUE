<script setup>
defineProps({ loading: Boolean, error: String, empty: Boolean })
defineEmits(['retry'])
</script>
<template>
  <a-skeleton v-if="loading" active />
  <a-alert v-else-if="error" type="error" :message="error"><template #action><a-button @click="$emit('retry')">Retry</a-button></template></a-alert>
  <a-empty v-else-if="empty" />
  <slot v-else />
</template>

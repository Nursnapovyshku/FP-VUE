<script setup>
defineProps({ title: String, description: String })
</script>
<template><section><h1>{{ title }}</h1><p v-if="description">{{ description }}</p><slot name="actions" /><slot /></section></template>

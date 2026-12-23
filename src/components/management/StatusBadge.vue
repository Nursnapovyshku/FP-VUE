<script setup>
defineProps({ status: { type: String, required: true } })
const colors = { pending: 'orange', accepted: 'green', rejected: 'red', open: 'green', closed: 'orange', completed: 'blue', active: 'green', blocked: 'red' }
</script>
<template><a-tag :color="colors[status]">{{ status }}</a-tag></template>

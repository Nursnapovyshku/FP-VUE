<script setup>
defineProps({ columns: Array, dataSource: Array, loading: Boolean, rowKey: { type: String, default: 'id' } })
</script>
<template><a-table :columns="columns" :data-source="dataSource" :loading="loading" :row-key="rowKey"><template #bodyCell="slot"><slot name="bodyCell" v-bind="slot" /></template></a-table></template>

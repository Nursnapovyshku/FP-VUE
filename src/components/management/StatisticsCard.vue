<script setup>
defineProps({ items: { type: Array, required: true } })
</script>
<template>
  <a-row :gutter="[16, 16]" style="margin-bottom: 16px">
    <a-col v-for="[title, value] in items" :key="title" :xs="12" :md="8" :lg="6">
      <a-card><a-statistic :title="title" :value="value" /></a-card>
    </a-col>
  </a-row>
</template>

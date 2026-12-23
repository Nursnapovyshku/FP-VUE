<script setup>
defineProps({ match: { type: Object, required: true } })
</script>
<template>
  <a-card title="Your match">
    <a-progress type="circle" :percent="match.percentage" :stroke-color="match.color" :format="(p) => `${p}%`" />
    <h3 :style="{ color: match.color }">{{ match.label }}</h3>
    <p>{{ match.matched.length }} of {{ match.total }} required skills matched.</p>
    <p>Matched: <a-tag v-for="s in match.matched" :key="s" color="green">{{ s }}</a-tag></p>
    <p>Missing: <a-tag v-for="s in match.missing" :key="s" color="red">{{ s }}</a-tag></p>
  </a-card>
</template>

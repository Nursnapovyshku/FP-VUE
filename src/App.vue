<script setup>
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
</script>
<template>
  <a-config-provider :theme="{ token: { colorPrimary: '#4F46E5', borderRadius: 12 } }">
    <AppHeader />
    <main class="page"><RouterView /></main>
    <AppFooter />
  </a-config-provider>
</template>

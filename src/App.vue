<script setup>
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'

const theme = {
  token: {
    colorPrimary: '#4F46E5',
    colorSuccess: '#16A34A',
    colorWarning: '#F59E0B',
    colorError: '#DC2626',
    colorText: '#0F172A',
    colorBorder: '#E2E8F0',
    borderRadius: 12,
    fontFamily: 'Inter, system-ui, sans-serif',
    controlHeight: 38
  }
}
</script>

<template>
  <a-config-provider :theme="theme">
    <AppHeader />
    <main class="page"><RouterView /></main>
    <AppFooter />
  </a-config-provider>
</template>

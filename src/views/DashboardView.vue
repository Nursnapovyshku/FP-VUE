<script setup>
import { onMounted } from 'vue'
import { useAuth } from '../composables/useAuth'
import { useRequest } from '../composables/useRequest'
import { managementApi } from '../actions/managementApi'
import PageLayout from '../components/common/PageLayout.vue'
import StateView from '../components/common/StateView.vue'
import DashboardOverview from '../components/management/DashboardOverview.vue'
const { user } = useAuth()
const { data, loading, error, run } = useRequest(managementApi.getDashboard)
onMounted(run)
</script>
<template>
  <PageLayout :title="`Hello, ${user?.name}`">
    <StateView :loading="loading" :error="error" @retry="run">
      <DashboardOverview v-if="data && user" :user="user" :dashboard="data" />
    </StateView>
  </PageLayout>
</template>

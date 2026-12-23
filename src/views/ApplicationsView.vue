<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'
import { useAction } from '../composables/useAction'
import { useApplications, applicationStatuses } from '../composables/useApplications'
import PageLayout from '../components/common/PageLayout.vue'
import StateView from '../components/common/StateView.vue'
import ApplicationCard from '../components/management/ApplicationCard.vue'
import ConfirmModal from '../components/management/ConfirmModal.vue'
const router = useRouter()
const auth = useAuthStore()
const { store, filter, filtered } = useApplications()
const { busy, act } = useAction()
const cancelling = ref(null)
async function cancel() {
  if (await act(() => store.cancelApplication(cancelling.value.id), 'Application cancelled')) cancelling.value = null
}
onMounted(store.fetchMyApplications)
</script>
<template>
  <PageLayout title="My applications">
    <a-alert v-if="auth.isOwner" type="info" style="margin-bottom: 16px" message="Requests to your projects are in My projects, Manage" />
    <a-tabs v-model:activeKey="filter">
      <a-tab-pane key="all" tab="All" />
      <a-tab-pane v-for="s in applicationStatuses" :key="s" :tab="s[0].toUpperCase() + s.slice(1)" />
    </a-tabs>
    <StateView :loading="store.loading" :error="store.error" :empty="!filtered.length" @retry="store.fetchMyApplications">
      <a-row :gutter="[16, 16]">
        <a-col v-for="a in filtered" :key="a.id" :xs="24" :md="12" :lg="8">
          <ApplicationCard :application="a" @view="router.push(`/projects/${$event}`)" @cancel="cancelling = $event" />
        </a-col>
      </a-row>
    </StateView>
    <ConfirmModal :open="!!cancelling" title="Cancel application" ok-text="Cancel application" cancel-text="Keep it" :loading="busy"
      @update:open="cancelling = null" @confirm="cancel">
      Cancel your application to "{{ cancelling?.projectTitle }}"?
    </ConfirmModal>
  </PageLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usersApi } from '../actions/usersApi'
import { useRequest } from '../composables/useRequest'
import PageLayout from '../components/common/PageLayout.vue'
import StateView from '../components/common/StateView.vue'
import UserCard from '../components/profile/UserCard.vue'

const router = useRouter()
const { data, loading, error, run } = useRequest(usersApi.getAll)
const name = ref(''), skill = ref(''), role = ref('')
const has = (text, q) => text.toLowerCase().includes(q.toLowerCase())
const users = computed(() => (data.value || []).filter((u) =>
  has(u.name, name.value) && has(u.skills.join(' '), skill.value) && (!role.value || u.role === role.value)))
onMounted(run)
</script>
<template>
  <PageLayout title="Find people">
    <template #actions>
      <a-space wrap style="margin-bottom:16px">
        <a-input v-model:value="name" placeholder="Name" />
        <a-input v-model:value="skill" placeholder="Skill" />
        <a-select v-model:value="role" style="width:160px" :options="[{ value: '', label: 'All roles' }, { value: 'participant' }, { value: 'owner' }]" />
      </a-space>
    </template>
    <StateView :loading="loading" :error="error" :empty="!users.length" @retry="run">
      <a-row :gutter="[16, 16]">
        <a-col v-for="u in users" :key="u.id" :xs="24" :md="12" :lg="8"><UserCard :user="u" @view-profile="(id) => router.push(`/users/${id}`)" /></a-col>
      </a-row>
    </StateView>
  </PageLayout>
</template>

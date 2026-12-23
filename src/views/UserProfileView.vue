<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { usersApi } from '../actions/usersApi'
import { useRequest } from '../composables/useRequest'
import StateView from '../components/common/StateView.vue'

const route = useRoute()
const { data: user, loading, error, run } = useRequest(usersApi.getById)
const load = () => route.params.id && run(route.params.id)
watch(() => route.params.id, load, { immediate: true })
</script>
<template>
  <StateView :loading="loading" :error="error" :empty="!user" @retry="load">
    <h1>{{ user.name }}</h1>
    <p v-for="f in ['role', 'bio', 'university', 'location', 'github']" :key="f"><b>{{ f }}:</b> {{ user[f] || '—' }}</p>
    <p><b>Skills:</b> <a-tag v-for="s in user.skills" :key="s">{{ s }}</a-tag></p>
    <p><b>Interests:</b> <a-tag v-for="s in user.interests" :key="s">{{ s }}</a-tag></p>
  </StateView>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProjectsStore } from '../store/projects'
import { useFavoritesStore } from '../store/favorites'
import { useAuthStore } from '../store/auth'
import { calculateMatch } from '../composables/useMatching'
import MatchBreakdown from '../components/projects/MatchBreakdown.vue'
import ApplyModal from '../components/projects/ApplyModal.vue'
const route = useRoute()
const router = useRouter()
const store = useProjectsStore()
const favorites = useFavoritesStore()
const auth = useAuthStore()
const open = ref(false)
const applied = ref(false)
const project = computed(() => store.currentProject)
const match = computed(() => calculateMatch(auth.user?.skills, project.value?.requiredSkills))
const canApply = computed(() => project.value.status === 'open' && project.value.currentMembers < project.value.maxMembers && (!auth.user || auth.user.role === 'participant'))
const apply = () => (auth.isAuthenticated ? (open.value = true) : router.push('/login'))
onMounted(favorites.fetchFavorites)
watch(() => route.params.id, (id) => { if (id) { applied.value = false; store.fetchProjectById(id) } }, { immediate: true })
</script>
<template>
  <a-button @click="router.push('/projects')">Back to projects</a-button>
  <a-alert v-if="store.error" type="error" :message="store.error" />
  <a-skeleton v-else-if="!project" active />
  <a-row v-else :gutter="24" style="margin-top: 16px">
    <a-col :xs="24" :lg="16">
      <h1>{{ project.title }}</h1>
      <p>{{ project.category }}, {{ project.type }}</p>
      <p>{{ project.description }}</p>
      <p><a-tag v-for="s in project.requiredSkills" :key="s">{{ s }}</a-tag></p>
      <p>Owner: {{ project.owner?.name }}</p>
      <p>Free positions: {{ project.maxMembers - project.currentMembers }}</p>
      <a-space wrap>
        <a-button type="primary" :disabled="!canApply || applied" @click="apply">{{ applied ? 'Application pending' : 'Apply to project' }}</a-button>
        <a-button @click="favorites.toggleFavorite(project.id)">{{ favorites.isFavorite(project.id) ? 'Remove from favorites' : 'Add to favorites' }}</a-button>
      </a-space>
    </a-col>
    <a-col :xs="24" :lg="8">
      <MatchBreakdown v-if="auth.isAuthenticated" :match="match" />
      <p v-else>Sign in to see your match</p>
    </a-col>
  </a-row>
  <ApplyModal v-if="project" v-model:open="open" :project="project" :applicant="auth.user?.name" @applied="applied = true" />
</template>

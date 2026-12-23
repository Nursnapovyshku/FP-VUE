<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '../store/projects'
import { useFavoritesStore } from '../store/favorites'
import ProjectGrid from '../components/projects/ProjectGrid.vue'
const store = useProjectsStore()
const favorites = useFavoritesStore()
onMounted(() => store.fetchProjects())
const list = computed(() => store.projects.filter((p) => favorites.isFavorite(p.id)))
</script>
<template>
  <h1>Favorites</h1>
  <a-alert v-if="store.error || favorites.error" type="error" :message="store.error || favorites.error" />
  <a-skeleton v-if="store.loading" active />
  <ProjectGrid v-else :projects="list" />
</template>

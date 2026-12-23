<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../../store/favorites'
import ProjectCard from './ProjectCard.vue'
defineProps({ projects: { type: Array, required: true } })
const router = useRouter()
const favorites = useFavoritesStore()
onMounted(favorites.fetchFavorites)
</script>
<template>
  <a-empty v-if="!projects.length" description="No projects here yet" />
  <a-row v-else :gutter="[16, 16]">
    <a-col v-for="p in projects" :key="p.id" :xs="24" :md="12" :lg="8">
      <ProjectCard :project="p" :is-favorite="favorites.isFavorite(p.id)"
        @toggle-favorite="favorites.toggleFavorite" @view-details="router.push(`/projects/${$event}`)" />
    </a-col>
  </a-row>
</template>

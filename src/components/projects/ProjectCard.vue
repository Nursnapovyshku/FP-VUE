<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../store/auth'
import { calculateMatch } from '../../composables/useMatching'
const props = defineProps({ project: { type: Object, required: true }, isFavorite: Boolean })
defineEmits(['toggle-favorite', 'view-details'])
const auth = useAuthStore()
const match = computed(() => calculateMatch(auth.user?.skills, props.project.requiredSkills))
</script>
<template>
  <a-card :title="project.title" style="border-radius: 14px; height: 100%">
    <template #extra>
      <a-button type="text" :aria-label="isFavorite ? 'Remove from favorites' : 'Add to favorites'" @click="$emit('toggle-favorite', project.id)">
        {{ isFavorite ? '★' : '☆' }}
      </a-button>
    </template>
    <p>{{ project.category }}, {{ project.type }} ({{ project.status }})</p>
    <p>{{ project.description }}</p>
    <p><a-tag v-for="skill in project.requiredSkills" :key="skill">{{ skill }}</a-tag></p>
    <p>{{ project.owner?.name }}: {{ project.currentMembers }}/{{ project.maxMembers }} members</p>
    <p v-if="auth.isAuthenticated" :style="{ color: match.color, fontWeight: 600 }">{{ match.percentage }}% · {{ match.label }}</p>
    <p v-else>Sign in to see your match</p>
    <a-button type="primary" @click="$emit('view-details', project.id)">View details</a-button>
  </a-card>
</template>

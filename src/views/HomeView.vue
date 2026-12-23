<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '../store/projects'
import { useAuthStore } from '../store/auth'
import ProjectGrid from '../components/projects/ProjectGrid.vue'
const store = useProjectsStore()
const auth = useAuthStore()
onMounted(() => store.fetchProjects())
const open = computed(() => store.projects.filter((p) => p.status === 'open'))
const members = computed(() => store.projects.reduce((sum, p) => sum + p.currentMembers, 0))
const categories = ['Technology', 'Education', 'Healthcare', 'Environment', 'Finance', 'Social Impact', 'Entertainment', 'Business', 'Other']
</script>
<template>
  <section style="padding: 32px 0">
    <h1 style="font-size: 40px">Find the right people. Build something great.</h1>
    <p>Discover projects, connect with talented people, and turn your ideas into reality.</p>
    <a-space wrap>
      <router-link to="/projects"><a-button type="primary">Explore projects</a-button></router-link>
      <router-link to="/people"><a-button>Find teammates</a-button></router-link>
      <router-link v-if="auth.isOwner" to="/projects/create"><a-button>Create project</a-button></router-link>
    </a-space>
  </section>
  <a-space size="large">
    <a-statistic title="Total projects" :value="store.projects.length" />
    <a-statistic title="Open projects" :value="open.length" />
    <a-statistic title="Active members" :value="members" />
  </a-space>
  <h2>Featured projects</h2>
  <a-alert v-if="store.error" type="error" :message="store.error" />
  <a-skeleton v-else-if="store.loading" active />
  <ProjectGrid v-else :projects="open.slice(0, 3)" />
  <h2>How it works</h2>
  <ol><li>Create your profile.</li><li>Discover matching projects.</li><li>Apply and join a team.</li></ol>
  <h2>Categories</h2>
  <a-space wrap>
    <router-link v-for="c in categories" :key="c" :to="{ path: '/projects', query: { category: c } }"><a-button>{{ c }}</a-button></router-link>
  </a-space>
  <h2>Ready to join a team?</h2>
  <router-link to="/projects"><a-button type="primary">Find a project</a-button></router-link>
</template>

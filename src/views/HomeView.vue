<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '../store/projects'
import ProjectGrid from '../components/projects/ProjectGrid.vue'
const store = useProjectsStore()
onMounted(() => store.fetchProjects())
const open = computed(() => store.projects.filter((p) => p.status === 'open'))
</script>
<template>
  <section style="padding: 48px 0">
    <h1 style="font-size: 40px">Find the right people. Build something great.</h1>
    <p>Discover projects, connect with talented people, and turn your ideas into reality.</p>
    <router-link to="/projects"><a-button type="primary" size="large">Explore projects</a-button></router-link>
  </section>
  <a-space size="large">
    <a-statistic title="Total projects" :value="store.projects.length" />
    <a-statistic title="Open projects" :value="open.length" />
  </a-space>
  <h2>Featured projects</h2>
  <a-alert v-if="store.error" type="error" :message="store.error" />
  <a-skeleton v-else-if="store.loading" active />
  <ProjectGrid v-else :projects="open.slice(0, 3)" />
  <h2>How it works</h2>
  <ol><li>Create your profile.</li><li>Discover matching projects.</li><li>Apply and join a team.</li></ol>
</template>

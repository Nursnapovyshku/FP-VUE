<script setup>
import { useProjectsStore } from '../store/projects'
import { useFilters, PAGE_SIZE } from '../composables/useFilters'
import ProjectGrid from '../components/projects/ProjectGrid.vue'
const store = useProjectsStore()
const { filters, page, sorted, visible, reset, load } = useFilters()
const opts = (list) => list.map((value) => ({ value, label: value }))
const selects = [
  ['category', 'Category', opts(['Technology', 'Education', 'Healthcare', 'Environment', 'Finance', 'Social Impact', 'Entertainment', 'Business', 'Other'])],
  ['type', 'Project type', opts(['Startup', 'Hackathon', 'University Project', 'Open Source', 'Personal Project'])],
  ['status', 'Status', opts(['open', 'closed', 'completed'])],
  ['skill', 'Skill', opts(['Vue.js', 'React', 'JavaScript', 'TypeScript', 'CSS', 'Node.js', 'Python', 'SQL', 'Git', 'Figma', 'UI/UX'])],
]
const sorts = [{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'match', label: 'Best match' }, { value: 'positions', label: 'Available positions' }]
</script>
<template>
  <h1>Explore projects</h1>
  <a-input v-model:value="filters.search" placeholder="Search by title" allow-clear />
  <a-space wrap style="margin: 16px 0">
    <a-select v-for="[key, label, options] in selects" :key="key" v-model:value="filters[key]" :placeholder="label" :options="options" allow-clear style="width: 170px" />
    <a-select v-model:value="filters.sort" :options="sorts" style="width: 190px" />
    <a-button @click="reset">Reset filters</a-button>
  </a-space>
  <a-alert v-if="store.error" type="error" :message="store.error"><template #action><a-button @click="load">Retry</a-button></template></a-alert>
  <a-skeleton v-else-if="store.loading" active />
  <template v-else>
    <p>{{ sorted.length }} projects found</p>
    <ProjectGrid :projects="visible" />
    <a-pagination v-model:current="page" :total="sorted.length" :page-size="PAGE_SIZE" :show-size-changer="false" hide-on-single-page style="margin-top: 24px; text-align: center" />
  </template>
</template>

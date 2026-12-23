<script setup>
import { useProjectForm, categories, types, statuses, skills } from '../../composables/useProjectForm'
const props = defineProps({ project: Object, loading: Boolean, submitText: { type: String, default: 'Save' } })
const emit = defineEmits(['submit', 'cancel'])
const { form, rules, minMembers } = useProjectForm(props.project)
</script>
<template>
  <a-form :model="form" :rules="rules" layout="vertical" style="max-width: 720px" @finish="emit('submit', { ...form })">
    <a-form-item label="Project title" name="title"><a-input v-model:value="form.title" :maxlength="100" /></a-form-item>
    <a-form-item label="Description" name="description"><a-textarea v-model:value="form.description" :rows="5" :maxlength="2000" show-count /></a-form-item>
    <a-form-item label="Category" name="category"><a-select v-model:value="form.category" :options="categories" /></a-form-item>
    <a-form-item label="Project type" name="type"><a-select v-model:value="form.type" :options="types" /></a-form-item>
    <a-form-item label="Required skills" name="requiredSkills"><a-select v-model:value="form.requiredSkills" mode="multiple" :options="skills" /></a-form-item>
    <a-form-item label="Maximum team members (with you)" name="maxMembers"><a-input-number v-model:value="form.maxMembers" :min="minMembers" :max="20" :precision="0" /></a-form-item>
    <a-form-item label="Cover image link (optional)" name="image"><a-input v-model:value="form.image" placeholder="https://..." /></a-form-item>
    <a-form-item label="Status" name="status"><a-select v-model:value="form.status" :options="statuses" /></a-form-item>
    <a-space>
      <a-button type="primary" html-type="submit" :loading="loading">{{ submitText }}</a-button>
      <a-button @click="emit('cancel')">Cancel</a-button>
    </a-space>
  </a-form>
</template>

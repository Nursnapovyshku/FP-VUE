<script setup>
import { useAuth } from '../../composables/useAuth'
const { isAuthenticated, user, store, logout } = useAuth()
</script>
<template>
  <header class="header">
    <RouterLink to="/"><b>TeamUp</b></RouterLink>
    <RouterLink to="/projects">Projects</RouterLink>
    <RouterLink to="/people">People</RouterLink>
    <template v-if="isAuthenticated">
      <RouterLink to="/dashboard">Dashboard</RouterLink>
      <RouterLink to="/favorites">Favorites</RouterLink>
      <RouterLink to="/applications">Applications</RouterLink>
      <RouterLink v-if="store.isOwner" to="/my-projects">My projects</RouterLink>
      <RouterLink v-if="store.isAdmin" to="/admin">Admin</RouterLink>
      <RouterLink to="/profile">Profile</RouterLink>
      <span style="margin-left: auto">{{ user?.name }} ({{ user?.role }})</span>
      <a-button @click="logout">Log out</a-button>
    </template>
    <template v-else>
      <RouterLink to="/login" style="margin-left: auto">Log in</RouterLink>
      <RouterLink to="/register">Sign up</RouterLink>
    </template>
  </header>
</template>

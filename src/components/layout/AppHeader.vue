<script setup>
import { useAuth } from '../../composables/useAuth'
const { isAuthenticated, user, store, logout } = useAuth()
</script>

<template>
  <header class="topbar">
    <RouterLink to="/" class="logo">Team<span>Up</span></RouterLink>

    <nav>
      <RouterLink to="/projects">Projects</RouterLink>
      <RouterLink to="/people">People</RouterLink>
      <template v-if="isAuthenticated">
        <RouterLink to="/dashboard">Dashboard</RouterLink>
        <RouterLink to="/favorites">Favorites</RouterLink>
        <RouterLink to="/applications">Applications</RouterLink>
        <RouterLink v-if="store.isOwner" to="/my-projects">My projects</RouterLink>
        <RouterLink v-if="store.isAdmin" to="/admin">Admin</RouterLink>
      </template>
    </nav>

    <div class="user">
      <template v-if="isAuthenticated">
        <RouterLink to="/profile" class="profile">
          <a-avatar style="background: #4f46e5">{{ user?.name?.[0] }}</a-avatar>
          {{ user?.name }}
        </RouterLink>
        <a-button shape="round" @click="logout">Log out</a-button>
      </template>
      <template v-else>
        <RouterLink to="/login"><a-button shape="round">Log in</a-button></RouterLink>
        <RouterLink to="/register"><a-button type="primary" shape="round">Sign up</a-button></RouterLink>
      </template>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky; top: 0; z-index: 10;
  display: flex; flex-wrap: wrap; align-items: center; gap: 24px;
  padding: 12px 32px;
  background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(10px);
  border-bottom: 1px solid #e2e8f0;
}
a { text-decoration: none; }
.logo { font-size: 22px; font-weight: 800; color: #0f172a; }
.logo span { color: #4f46e5; }
nav { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 auto; }
nav a { padding: 7px 14px; border-radius: 999px; color: #475569; font-weight: 500; }
nav a:hover { background: #f1f5f9; }
nav a.router-link-active { background: #eef2ff; color: #4f46e5; }
.user { display: flex; align-items: center; gap: 12px; }
.profile { display: flex; align-items: center; gap: 8px; color: #0f172a; font-weight: 600; }
</style>

<script setup>
import { useAuth } from '../composables/useAuth'
const { user } = useAuth()
</script>
<template><h1>Hello, {{ user?.name }}</h1></template>

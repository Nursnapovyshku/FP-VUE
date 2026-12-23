<script setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { store, loading, error } = useAuth()
const form = reactive({ email: '', password: '' })
onMounted(() => { store.error = '' })

async function onFinish() {
  if (await store.login(form)) router.push('/dashboard')
}
</script>
<template>
  <a-card title="Welcome back" class="narrow">
    <a-alert v-if="error" type="error" :message="error" style="margin-bottom: 16px" />
    <a-form :model="form" layout="vertical" @finish="onFinish">
      <a-form-item label="Email" name="email" :rules="[{ required: true, type: 'email', message: 'Enter a valid email' }]">
        <a-input v-model:value="form.email" />
      </a-form-item>
      <a-form-item label="Password" name="password" :rules="[{ required: true, message: 'Enter your password' }]">
        <a-input-password v-model:value="form.password" />
      </a-form-item>
      <a-button type="primary" html-type="submit" :loading="loading" block>Log in</a-button>
    </a-form>
  </a-card>
</template>

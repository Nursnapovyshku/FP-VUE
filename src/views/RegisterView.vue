<script setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { store, loading, error } = useAuth()
const form = reactive({ name: '', email: '', password: '', confirm: '', role: 'participant' })
onMounted(() => { store.error = '' })

const rules = {
  name: [{ required: true, min: 2, message: 'At least 2 characters' }],
  email: [{ required: true, type: 'email', message: 'Enter a valid email' }],
  password: [{ required: true, min: 8, message: 'At least 8 characters' }],
  confirm: [{
    required: true,
    validator: (_, value) => value === form.password ? Promise.resolve() : Promise.reject('Passwords do not match')
  }]
}

async function onFinish() {
  const { confirm, ...data } = form
  if (await store.register(data)) router.push('/dashboard')
}
</script>
<template>
  <a-card title="Create account" class="narrow">
    <a-alert v-if="error" type="error" :message="error" style="margin-bottom: 16px" />
    <a-form :model="form" :rules="rules" layout="vertical" @finish="onFinish">
      <a-form-item label="Full name" name="name"><a-input v-model:value="form.name" /></a-form-item>
      <a-form-item label="Email" name="email"><a-input v-model:value="form.email" /></a-form-item>
      <a-form-item label="Password" name="password"><a-input-password v-model:value="form.password" /></a-form-item>
      <a-form-item label="Confirm password" name="confirm"><a-input-password v-model:value="form.confirm" /></a-form-item>
      <a-form-item label="Account type" name="role">
        <a-radio-group v-model:value="form.role">
          <a-radio value="participant">Participant</a-radio>
          <a-radio value="owner">Project owner</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-button type="primary" html-type="submit" :loading="loading" block>Sign up</a-button>
    </a-form>
  </a-card>
</template>

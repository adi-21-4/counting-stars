<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../services/api'
import AuthLayout from '../../components/AuthLayout.vue'
import PasswordField from '../../components/PasswordField.vue'

const router = useRouter()

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const login = async () => {
  error.value = ''

  if (!username.value || !password.value) {
    error.value = 'Please enter your username and password.'
    return
  }

  loading.value = true

  try {
    const response = await api.post(
      '/auth/login',
      {
        username: username.value,
        password: password.value
      }
    )

    if (response.data.success) {
      localStorage.setItem(
        'admin_token',
        response.data.token
      )

      localStorage.setItem(
        'admin_user',
        JSON.stringify(response.data.user)
      )

      router.push('/admin')
    }
  } catch (err) {
    console.error('Login failed:', err)

    error.value =
      err.response?.data?.error ||
      "We couldn't sign you in. Check your connection and try again."
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Leaders only" text="Sign in to review applications, post announcements and change clan settings." icon="castle">
    <h2 class="text-3xl">Sign in</h2>
    <form class="mt-6 space-y-5" @submit.prevent="login">
      <div>
        <label for="username" class="label">Username</label>
        <input id="username" v-model="username" type="text" autocomplete="username" autocapitalize="none" class="field" />
      </div>
      <div>
        <label for="password" class="label">Password</label>
        <PasswordField id="password" v-model="password" autocomplete="current-password" />
      </div>
      <p v-if="error" role="alert" class="notice notice-bad">{{ error }}</p>
      <button type="submit" :disabled="loading" class="btn btn-gold w-full">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
    <p class="mt-6">
      Helping to run the clan?
      <RouterLink to="/admin/register" class="font-extrabold underline underline-offset-4">Request admin access</RouterLink>
    </p>
  </AuthLayout>
</template>

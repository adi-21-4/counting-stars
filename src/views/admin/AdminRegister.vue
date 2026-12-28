<script setup>
import { reactive, ref } from 'vue'
import api from '../../services/api'
import AuthLayout from '../../components/AuthLayout.vue'
import PasswordField from '../../components/PasswordField.vue'

const form = reactive({
  username: '',
  password: '',
  reason: ''
})

const loading = ref(false)
const error = ref('')
const success = ref('')

async function submitRequest() {
  loading.value = true
  error.value = ''

  try {
    const response = await api.post('/auth/register', {
      username: form.username.trim(),
      password: form.password,
      reason: form.reason.trim()
    })

    success.value =
      response.data.message ||
      'Your admin registration request has been submitted.'

    form.username = ''
    form.password = ''
    form.reason = ''

  } catch (err) {
    error.value =
      err.response?.data?.error ||
      'Unable to submit the request. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Help run the clan" text="Ask for a Co-Leader admin account. Clan leadership reviews every request." icon="scroll">
    <div v-if="success" role="status">
      <h2 class="text-3xl">Request sent</h2>
      <p class="mt-3 leading-relaxed">Once leadership approves it, you can sign in with the username and password you chose.</p>
      <RouterLink to="/admin/login" class="btn btn-gold mt-6 w-full">Go to sign in</RouterLink>
    </div>

    <template v-else>
      <h2 class="text-3xl">Request admin access</h2>
      <form class="mt-6 space-y-5" @submit.prevent="submitRequest">
        <div>
          <label for="username" class="label">Username</label>
          <input
            id="username" v-model="form.username" type="text" required minlength="3" maxlength="50"
            autocomplete="username" autocapitalize="none" class="field"
          />
        </div>
        <div>
          <label for="password" class="label">Password</label>
          <PasswordField
            id="password" v-model="form.password" required minlength="8"
            autocomplete="new-password" aria-describedby="password-help"
          />
          <p id="password-help" class="mt-1.5 text-sm">At least 8 characters. Don't reuse your Supercell ID password.</p>
        </div>
        <div>
          <label for="reason" class="label">Why do you need access?</label>
          <textarea id="reason" v-model="form.reason" required rows="4" class="field resize-y"></textarea>
        </div>
        <p v-if="error" role="alert" class="notice notice-bad">{{ error }}</p>
        <button type="submit" :disabled="loading" class="btn btn-gold w-full">
          {{ loading ? 'Sending…' : 'Send request' }}
        </button>
      </form>
      <p class="mt-6">
        Already have an account?
        <RouterLink to="/admin/login" class="font-extrabold underline underline-offset-4">Sign in</RouterLink>
      </p>
    </template>
  </AuthLayout>
</template>

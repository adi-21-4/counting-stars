<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../services/api'
import { currentLeagueName, leagues } from '../../data/leagues'
import AdminLayout from '../../components/AdminLayout.vue'

const router = useRouter()

const token = () => localStorage.getItem('admin_token')
const headers = () => ({ Authorization: `Bearer ${token()}` })

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref('')

const settings = ref({
  minTownHall: 15,
  minLeague: 'Skeleton 1',
  minimumDonations: 1000,
  warParticipationRequired: true,
  recruitmentOpen: true,
  rules: '',
  recruitmentRequirements: ''
})

const fetchSettings = async () => {
  try {
    const response = await api.get('/admin/clan-settings', {
      headers: headers()
    })
    settings.value = { ...settings.value, ...(response.data.settings || {}) }

    settings.value.minLeague = currentLeagueName(settings.value.minLeague)
  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 422) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      router.push('/admin/login')
      return
    }
    error.value = err.response?.data?.error || 'Unable to load clan settings.'
  } finally {
    loading.value = false
  }
}

const saveSettings = async () => {
  saving.value = true
  error.value = ''
  success.value = ''

  try {
    const response = await api.patch(
      '/admin/clan-settings',
      settings.value,
      { headers: headers() }
    )

    settings.value = { ...settings.value, ...(response.data.settings || {}) }

    settings.value.minLeague = currentLeagueName(settings.value.minLeague)
    success.value = 'Clan settings saved successfully.'
  } catch (err) {
    error.value = err.response?.data?.error || 'Unable to save clan settings.'
  } finally {
    saving.value = false
  }
}

onMounted(fetchSettings)
</script>

<template>
  <AdminLayout title="Clan settings" text="What recruits see on the Join Us page." :loading="loading">
    <form class="space-y-8" @submit.prevent="saveSettings">
      <section class="panel p-5 sm:p-7">
        <h2 class="text-2xl">Recruitment</h2>
        <div class="mt-5 grid gap-x-10 gap-y-1 md:grid-cols-2">
          <label
            v-for="[key, title, help] in [
              ['recruitmentOpen', 'Accept applications', 'Turn off to close the Join Us form.'],
              ['warParticipationRequired', 'Wars required', 'Recruits must take part in wars regularly.']
            ]"
            :key="key"
            class="flex cursor-pointer items-center justify-between gap-5 py-3"
          >
            <span>
              <span class="block font-extrabold">{{ title }}</span>
              <span class="block text-sm text-slate-300">{{ help }}</span>
            </span>
            <input v-model="settings[key]" type="checkbox" role="switch" class="switch" />
          </label>
        </div>
      </section>

      <section class="panel p-5 sm:p-7">
        <h2 class="text-2xl">Requirements</h2>
        <div class="mt-5 grid gap-5 md:grid-cols-3">
          <label>
            <span class="label">Minimum Town Hall</span>
            <input v-model.number="settings.minTownHall" type="number" min="1" max="19" required class="field" />
          </label>
          <label>
            <span class="label">Minimum Ranked League</span>
            <select v-model="settings.minLeague" class="field">
              <option v-for="league in leagues" :key="league" :value="league">{{ league }}</option>
            </select>
          </label>
          <label>
            <span class="label">Expected donations</span>
            <input v-model.number="settings.minimumDonations" type="number" min="0" required class="field" />
          </label>
        </div>
        <label class="mt-5 block">
          <span class="label">Requirements in your own words</span>
          <textarea v-model="settings.recruitmentRequirements" rows="5" class="field resize-y"></textarea>
        </label>
      </section>

      <section class="panel p-5 sm:p-7">
        <h2 class="text-2xl"><label for="rules">Clan rules</label></h2>
        <textarea id="rules" v-model="settings.rules" rows="7" class="field mt-5 resize-y"></textarea>
      </section>

      <div class="flex flex-wrap items-center justify-end gap-4">
        <p v-if="error" role="alert" class="notice notice-bad">{{ error }}</p>
        <p v-if="success" role="status" class="notice notice-good">Settings saved</p>
        <button type="submit" :disabled="saving" class="btn btn-gold">{{ saving ? 'Saving…' : 'Save settings' }}</button>
      </div>
    </form>
  </AdminLayout>
</template>

<style scoped>
.switch {
  position: relative;
  flex: none;
  width: 3.6rem;
  height: 2rem;
  appearance: none;
  border: 2px solid var(--color-ink);
  border-radius: 1rem;
  background: #131e3c;
  cursor: pointer;
  transition: background-color 160ms ease;
}

.switch::before {
  content: "";
  position: absolute;
  top: 0.2rem;
  left: 0.2rem;
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 50%;
  background: #c0cbe9;
  transition: transform 180ms var(--ease-out);
}

.switch:checked {
  background: #79bf2a;
}

.switch:checked::before {
  background: #fff;
  transform: translateX(1.6rem);
}
</style>

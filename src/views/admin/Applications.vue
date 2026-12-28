<script setup>
import { onMounted, ref } from 'vue'
import api from '../../services/api'
import AdminLayout from '../../components/AdminLayout.vue'
import GameIcon from '../../components/GameIcon.vue'
import StatusTag from '../../components/StatusTag.vue'
import TownHall from '../../components/TownHall.vue'

const applications = ref([])
const loading = ref(true)
const error = ref('')
const updating = ref(null)

const getToken = () => {
  return localStorage.getItem('admin_token')
}

const fetchApplications = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get(
      '/admin/applications',
      {
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    )

    applications.value =
      response.data.applications || []

  } catch (err) {
    console.error(err)

    if (err.response?.status === 401 || err.response?.status === 422) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')

      window.location.href = '/admin/login'
      return
    }

    error.value =
      err.response?.data?.error ||
      'Unable to load applications.'
  } finally {
    loading.value = false
  }
}

const updateStatus = async (application, status) => {
  updating.value = application.id

  try {
    const response = await api.patch(
      `/admin/applications/${application.id}`,
      {
        status
      },
      {
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    )

    if (response.data.success) {
      application.status = status
      application.reviewedBy =
        response.data.application.reviewedBy
    }

  } catch (err) {
    console.error(err)

    error.value =
      err.response?.data?.error ||
      'Unable to update application.'
  } finally {
    updating.value = null
  }
}

const formatDate = date => {
  if (!date) return '—'

  return new Date(date).toLocaleString()
}

onMounted(fetchApplications)
</script>

<template>
  <AdminLayout title="Applications" text="Players who want to join Counting Stars." :loading="loading">
    <p v-if="error" role="alert" class="notice notice-bad mb-6">{{ error }}</p>

    <div v-if="!applications.length" class="panel flex flex-col items-center p-10 text-center">
      <GameIcon name="scroll" class="h-24 w-24" />
      <h2 class="mt-4 text-2xl">No applications yet</h2>
      <p class="mt-2 text-slate-300">New ones from the Join Us page appear here.</p>
    </div>

    <ul v-else class="space-y-5">
      <li v-for="application in applications" :key="application.id" class="panel p-5 sm:p-7">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-4">
          <TownHall :level="application.townHallLevel" class="!h-20 !w-20" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-3">
              <h2 class="break-words text-2xl">{{ application.playerName }}</h2>
              <StatusTag :status="application.status" />
            </div>
            <p class="mt-1 text-slate-300">{{ application.playerTag }}</p>
          </div>
          <div v-if="application.status === 'pending'" class="flex w-full gap-3 sm:w-auto">
            <button type="button" class="btn btn-green btn-small flex-1" :disabled="updating === application.id" @click="updateStatus(application, 'approved')">Approve</button>
            <button type="button" class="btn btn-night btn-small flex-1" :disabled="updating === application.id" @click="updateStatus(application, 'rejected')">Reject</button>
          </div>
        </div>

        <dl class="mt-6 flex flex-wrap gap-x-10 gap-y-4">
          <div v-for="[label, value] in [
            ['Ranked League', application.league || 'Not given'],
            ['Age', application.age],
            ['Discord', application.discord || 'Not given']
          ]" :key="label">
            <dt class="text-sm text-slate-300">{{ label }}</dt>
            <dd class="break-all text-lg font-extrabold">{{ value }}</dd>
          </div>
        </dl>

        <h3 class="mt-5 text-sm text-slate-300">Why they want to join</h3>
        <p class="mt-1 max-w-[70ch] whitespace-pre-line break-words leading-relaxed">{{ application.reason }}</p>

        <p class="mt-5 text-sm text-slate-400">
          Applied {{ formatDate(application.createdAt) }}<template v-if="application.reviewedBy">. Reviewed by {{ application.reviewedBy }}</template>
        </p>
      </li>
    </ul>
  </AdminLayout>
</template>

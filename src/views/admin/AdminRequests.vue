<script setup>
import { onMounted, ref } from 'vue'
import api from '../../services/api'
import AdminLayout from '../../components/AdminLayout.vue'
import GameIcon from '../../components/GameIcon.vue'
import StatusTag from '../../components/StatusTag.vue'

const requests = ref([])
const loading = ref(true)
const error = ref('')
const processingId = ref(null)

async function loadRequests() {
  loading.value = true
  error.value = ''

  try {
    const token = localStorage.getItem('admin_token')

    const response = await api.get('/admin/requests', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    requests.value = response.data.requests || []

  } catch (err) {
    error.value =
      err.response?.data?.error ||
      'Unable to load admin requests.'
  } finally {
    loading.value = false
  }
}

async function reviewRequest(id, status) {
  const requestedRole =
    requests.value.find((request) => request.id === id)?.requestedRole || 'co_leader'

  const roleLabel =
    requestedRole === 'leader'
      ? 'Leader'
      : 'Co-Leader'

  const action =
    status === 'approved'
      ? `approve this user as ${roleLabel}`
      : 'reject this admin request'

  if (!window.confirm(`Are you sure you want to ${action}?`)) {
    return
  }

  processingId.value = id
  error.value = ''

  try {
    const token = localStorage.getItem('admin_token')

    await api.patch(
      `/admin/requests/${id}`,
      { status },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    await loadRequests()

  } catch (err) {
    error.value =
      err.response?.data?.error ||
      'Unable to process the admin request.'
  } finally {
    processingId.value = null
  }
}

function formatDate(date) {
  if (!date) return 'Unknown date'

  return new Date(date).toLocaleString()
}

onMounted(() => {
  loadRequests()
})
</script>

<template>
  <AdminLayout title="Admin requests" text="People asking for access to these pages." :loading="loading && !requests.length">
    <p v-if="error" role="alert" class="notice notice-bad mb-6">{{ error }}</p>

    <div v-if="!requests.length" class="panel flex flex-col items-center p-10 text-center">
      <GameIcon name="lock" class="h-24 w-24" />
      <h2 class="mt-4 text-2xl">No requests yet</h2>
      <p class="mt-2 text-slate-300">When someone asks for admin access, you can approve or reject it here.</p>
    </div>

    <ul v-else class="space-y-5">
      <li v-for="request in requests" :key="request.id" class="panel p-5 sm:p-7">
        <div class="flex flex-wrap items-center gap-3">
          <h2 class="text-2xl">{{ request.username }}</h2>
          <StatusTag :status="request.status" />
        </div>
        <p class="mt-1 text-slate-300">
          Wants {{ request.requestedRole === 'leader' ? 'Leader' : 'Co-Leader' }} access, sent {{ formatDate(request.createdAt) }}
        </p>
        <p class="mt-4 max-w-[70ch] whitespace-pre-wrap break-words leading-relaxed">{{ request.reason }}</p>

        <div v-if="request.status === 'pending'" class="mt-6 flex flex-wrap gap-3">
          <button type="button" class="btn btn-green btn-small" :disabled="processingId === request.id" @click="reviewRequest(request.id, 'approved')">Approve</button>
          <button type="button" class="btn btn-night btn-small" :disabled="processingId === request.id" @click="reviewRequest(request.id, 'rejected')">Reject</button>
        </div>
        <p v-else class="mt-5 text-sm text-slate-400">
          Reviewed<template v-if="request.reviewedBy"> by {{ request.reviewedBy }}</template><template v-if="request.reviewedAt">, {{ formatDate(request.reviewedAt) }}</template>
        </p>
      </li>
    </ul>
  </AdminLayout>
</template>

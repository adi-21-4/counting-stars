<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import api from '../../services/api'
import { Plus } from 'lucide-vue-next'
import AdminLayout from '../../components/AdminLayout.vue'
import GameIcon from '../../components/GameIcon.vue'

const announcements = ref([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref('')

const showForm = ref(false)
const dialog = ref(null)

const openDialog = async () => {
  showForm.value = true
  await nextTick()
  dialog.value?.showModal()
}

const editingId = ref(null)

const form = ref({
  title: '',
  content: '',
  category: 'general',
  isPublished: true
})

const categories = [
  {
    value: 'general',
    label: 'General'
  },
  {
    value: 'war',
    label: 'War'
  },
  {
    value: 'cwl',
    label: 'CWL'
  },
  {
    value: 'recruitment',
    label: 'Recruitment'
  },
  {
    value: 'event',
    label: 'Event'
  },
  {
    value: 'important',
    label: 'Important'
  }
]

const sortedAnnouncements = computed(() => {
  return [...announcements.value].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
})

const getCategoryLabel = (category) => {
  const item = categories.find(
    (categoryItem) => categoryItem.value === category
  )

  return item ? item.label : category
}

const resetForm = () => {
  form.value = {
    title: '',
    content: '',
    category: 'general',
    isPublished: true
  }

  editingId.value = null
}

const openCreateForm = () => {
  clearMessages()
  resetForm()
  openDialog()
}

const openEditForm = (announcement) => {
  clearMessages()

  editingId.value = announcement.id

  form.value = {
    title: announcement.title,
    content: announcement.content,
    category: announcement.category,
    isPublished: announcement.isPublished
  }

  openDialog()
}

const closeForm = () => {
  showForm.value = false
  resetForm()
}

const clearMessages = () => {
  error.value = ''
  success.value = ''
}

const handleAuthError = (status) => {
  if (status === 401 || status === 422) {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')

    window.location.href = '/admin/login'

    return true
  }

  return false
}

const fetchAnnouncements = async () => {
  loading.value = true
  error.value = ''

  try {
    const token = localStorage.getItem('admin_token')

    const response = await api.get(
      '/admin/announcements',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    announcements.value = response.data.announcements || []
  } catch (err) {
    console.error('Failed to fetch announcements:', err)

    if (handleAuthError(err.response?.status)) {
      return
    }

    error.value =
      err.response?.data?.error ||
      'Failed to load announcements.'
  } finally {
    loading.value = false
  }
}

const saveAnnouncement = async () => {
  clearMessages()

  if (!form.value.title.trim()) {
    error.value = 'Please enter an announcement title.'
    return
  }

  if (!form.value.content.trim()) {
    error.value = 'Please enter announcement content.'
    return
  }

  saving.value = true

  try {
    const token = localStorage.getItem('admin_token')

    const payload = {
      title: form.value.title.trim(),
      content: form.value.content.trim(),
      category: form.value.category,
      isPublished: form.value.isPublished
    }

    let response

    if (editingId.value) {
      response = await api.patch(
        `/admin/announcements/${editingId.value}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
    } else {
      response = await api.post(
        '/admin/announcements',
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )
    }

    if (response.data.success) {
      success.value = editingId.value
        ? 'Announcement updated successfully.'
        : 'Announcement created successfully.'

      closeForm()

      await fetchAnnouncements()
    }
  } catch (err) {
    console.error('Failed to save announcement:', err)

    if (handleAuthError(err.response?.status)) {
      return
    }

    error.value =
      err.response?.data?.error ||
      'Failed to save announcement.'
  } finally {
    saving.value = false
  }
}

const togglePublished = async (announcement) => {
  clearMessages()

  try {
    const token = localStorage.getItem('admin_token')

    await api.patch(
      `/admin/announcements/${announcement.id}`,
      {
        isPublished: !announcement.isPublished
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    success.value = announcement.isPublished
      ? 'Announcement unpublished.'
      : 'Announcement published.'

    await fetchAnnouncements()
  } catch (err) {
    console.error('Failed to update publication status:', err)

    if (handleAuthError(err.response?.status)) {
      return
    }

    error.value =
      err.response?.data?.error ||
      'Failed to update announcement.'
  }
}

const deleteAnnouncement = async (announcement) => {
  const confirmed = window.confirm(
    `Delete "${announcement.title}"?\n\nThis action cannot be undone.`
  )

  if (!confirmed) {
    return
  }

  clearMessages()

  try {
    const token = localStorage.getItem('admin_token')

    await api.delete(
      `/admin/announcements/${announcement.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    success.value = 'Announcement deleted successfully.'

    await fetchAnnouncements()
  } catch (err) {
    console.error('Failed to delete announcement:', err)

    if (handleAuthError(err.response?.status)) {
      return
    }

    error.value =
      err.response?.data?.error ||
      'Failed to delete announcement.'
  }
}

const formatDate = (dateString) => {
  if (!dateString) {
    return 'Unknown date'
  }

  return new Date(dateString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchAnnouncements()
})
</script>

<template>
  <AdminLayout title="Announcements" text="News shown on the clan's home page." :loading="loading && !announcements.length">
    <template #actions>
      <button type="button" class="btn btn-gold btn-small" @click="openCreateForm"><Plus class="h-5 w-5" /> New announcement</button>
    </template>

    <p v-if="error && !showForm" role="alert" class="notice notice-bad mb-6">{{ error }}</p>
    <p v-if="success" role="status" class="notice notice-good mb-6">{{ success }}</p>

    <div v-if="!sortedAnnouncements.length" class="panel flex flex-col items-center p-10 text-center">
      <GameIcon name="scroll" class="h-24 w-24" />
      <h2 class="mt-4 text-2xl">Nothing announced yet</h2>
      <p class="mt-2 text-slate-300">Tell the clan about the next war, CWL or event.</p>
    </div>

    <ul v-else class="space-y-5">
      <li v-for="announcement in sortedAnnouncements" :key="announcement.id" class="panel p-5 sm:p-7">
        <div class="flex flex-wrap gap-2">
          <span class="tag">{{ getCategoryLabel(announcement.category) }}</span>
          <span class="tag" :class="announcement.isPublished ? 'tag-good' : 'tag-wait'">{{ announcement.isPublished ? 'Published' : 'Draft' }}</span>
        </div>
        <h2 class="mt-3 break-words text-2xl">{{ announcement.title }}</h2>
        <p class="mt-2 max-w-[70ch] whitespace-pre-wrap break-words leading-relaxed">{{ announcement.content }}</p>
        <p class="mt-4 text-sm text-slate-400">
          {{ formatDate(announcement.createdAt) }}<template v-if="announcement.createdBy">, by {{ announcement.createdBy }}</template>
        </p>
        <div class="mt-5 flex flex-wrap gap-3">
          <button type="button" class="btn btn-night btn-small" @click="openEditForm(announcement)">Edit</button>
          <button type="button" class="btn btn-night btn-small" @click="togglePublished(announcement)">{{ announcement.isPublished ? 'Unpublish' : 'Publish' }}</button>
          <button type="button" class="btn btn-night btn-small" @click="deleteAnnouncement(announcement)">Delete</button>
        </div>
      </li>
    </ul>

    <dialog v-if="showForm" ref="dialog" class="paper" aria-labelledby="form-title" @close="closeForm">
      <form class="space-y-5 p-6 sm:p-8" novalidate @submit.prevent="saveAnnouncement">
        <h2 id="form-title" class="text-3xl">{{ editingId ? 'Edit announcement' : 'New announcement' }}</h2>
        <div>
          <label for="title" class="label">Title</label>
          <input id="title" v-model="form.title" type="text" maxlength="150" class="field" />
        </div>
        <div>
          <label for="category" class="label">Category</label>
          <select id="category" v-model="form.category" class="field">
            <option v-for="category in categories" :key="category.value" :value="category.value">{{ category.label }}</option>
          </select>
        </div>
        <div>
          <label for="message" class="label">Message</label>
          <textarea id="message" v-model="form.content" rows="6" maxlength="5000" class="field resize-y"></textarea>
          <p class="mt-1 text-right text-sm">{{ form.content.length }} / 5000</p>
        </div>
        <label class="flex cursor-pointer items-center gap-3">
          <input v-model="form.isPublished" type="checkbox" class="h-5 w-5 accent-[#a24d07]" />
          <span class="font-extrabold">Show it on the website now</span>
        </label>
        <p v-if="error" role="alert" class="notice notice-bad">{{ error }}</p>
        <div class="flex flex-wrap justify-end gap-3">
          <button type="button" class="btn btn-night" @click="closeForm">Cancel</button>
          <button type="submit" :disabled="saving" class="btn btn-gold">{{ saving ? 'Saving…' : editingId ? 'Save changes' : 'Create' }}</button>
        </div>
      </form>
    </dialog>
  </AdminLayout>
</template>

<style scoped>
dialog {
  width: min(40rem, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  margin: auto;
  overflow-y: auto;
}

dialog::backdrop {
  background: rgb(9 13 32 / 0.75);
}
</style>

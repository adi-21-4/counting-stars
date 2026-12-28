<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import api, { getCurrentWar, getMembers } from '../../services/api'
import AdminLayout from '../../components/AdminLayout.vue'
import GameIcon from '../../components/GameIcon.vue'
import StatusTag from '../../components/StatusTag.vue'
import TownHall from '../../components/TownHall.vue'

const router = useRouter()

const user = ref({})
const applications = ref([])
const announcements = ref([])
const members = ref(null)
const war = ref(null)
const loading = ref(true)
const error = ref('')

const withStatus = status => applications.value.filter(application => application.status === status).length
const recentApplications = computed(() => applications.value.slice(0, 5))
const latestAnnouncement = computed(() => announcements.value[0] || null)
const published = computed(() => announcements.value.filter(announcement => announcement.isPublished).length)

const counts = computed(() => [
  { label: 'Waiting for review', value: withStatus('pending'), icon: 'scroll' },
  { label: 'Approved', value: withStatus('approved'), icon: 'shield' },
  { label: 'Rejected', value: withStatus('rejected'), icon: 'lock' },
  { label: 'Clan members', value: members.value?.length ?? '--', icon: 'helmet' }
])

const hasWar = computed(() => Boolean(war.value?.opponent?.name) && war.value.state !== 'notInWar')

// A result only exists once the war is over.
const warStatus = computed(() => {
  const { state, clan, opponent } = war.value
  if (state === 'preparation') return 'Preparation Day'
  if (state === 'inWar') return 'Battle Day'

  const lead = (clan.stars || 0) - (opponent.stars || 0) ||
    (clan.destructionPercentage || 0) - (opponent.destructionPercentage || 0)
  return lead > 0 ? 'Victory' : lead < 0 ? 'Defeat' : 'Draw'
})

const fetchDashboard = async () => {
  loading.value = true
  error.value = ''

  const options = { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } }

  try {
    // The clan calls report failure instead of throwing, so an outage at
    // Supercell never blocks the admin's own work.
    const [me, applicationList, announcementList, memberList, currentWar] = await Promise.all([
      api.get('/auth/me', options),
      api.get('/admin/applications', options),
      api.get('/admin/announcements', options),
      getMembers(),
      getCurrentWar()
    ])

    user.value = me.data.user
    applications.value = applicationList.data.applications || []
    announcements.value = announcementList.data.announcements || []
    members.value = memberList.data?.data || null
    war.value = currentWar.data?.data || null
  } catch (err) {
    console.error('Dashboard loading failed:', err)

    if (err.response?.status === 401 || err.response?.status === 422) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      router.push('/admin/login')
      return
    }

    error.value = err.response?.data?.error || "The dashboard isn't loading. Check your connection and try again."
  } finally {
    loading.value = false
  }
}

const formatDate = date => date ? new Date(date).toLocaleString() : ''

onMounted(fetchDashboard)
</script>

<template>
  <AdminLayout
    title="Dashboard"
    :text="user.username ? `Signed in as ${user.username}, ${user.role === 'co_leader' ? 'Co-Leader' : 'Leader'}` : ''"
    :loading="loading"
  >
    <div v-if="error" role="alert" class="notice notice-bad flex-wrap justify-between">
      {{ error }}
      <button type="button" class="btn btn-gold btn-small" @click="fetchDashboard">Try again</button>
    </div>

    <template v-else>
      <dl class="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4">
        <div v-for="count in counts" :key="count.label" class="flex items-center gap-3 sm:gap-4">
          <GameIcon :name="count.icon" class="h-14 w-14 shrink-0 sm:h-20 sm:w-20" />
          <div class="flex flex-col-reverse">
            <dd class="num text-3xl sm:text-4xl">{{ count.value }}</dd>
            <dt class="text-sm text-slate-300 sm:text-base">{{ count.label }}</dt>
          </div>
        </div>
      </dl>

      <section class="mt-12">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-3xl">Recent applications</h2>
          <RouterLink to="/admin/applications" class="btn btn-gold btn-small">Review applications</RouterLink>
        </div>
        <p v-if="!recentApplications.length" class="panel p-6 text-slate-300">No one has applied yet.</p>
        <ul v-else class="panel divide-y-2 divide-[#14203f] px-4 sm:px-6">
          <li v-for="application in recentApplications" :key="application.id" class="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
            <TownHall :level="application.townHallLevel" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-lg font-extrabold">{{ application.playerName }}</p>
              <p class="text-sm text-slate-300">{{ application.playerTag }}</p>
            </div>
            <p class="hidden text-slate-300 md:block">{{ application.league || 'No league given' }}</p>
            <p class="hidden text-slate-300 lg:block">{{ formatDate(application.createdAt) }}</p>
            <StatusTag :status="application.status" />
          </li>
        </ul>
      </section>

      <div class="mt-12 grid gap-8 lg:grid-cols-2">
        <section class="flex flex-col">
          <h2 class="mb-4 text-3xl">Current war</h2>
          <div class="war flex flex-1 flex-col items-start rounded-2xl p-6">
            <template v-if="hasWar">
              <p class="font-display text-2xl">{{ warStatus }}</p>
              <p class="mt-1">against {{ war.opponent.name }}</p>
              <dl class="my-5 flex flex-wrap gap-x-9 gap-y-3">
                <div v-for="[label, value] in [
                  ['Stars', war.clan.stars ?? 0],
                  ['Destruction', `${(war.clan.destructionPercentage ?? 0).toFixed(1)}%`],
                  ['Attacks', war.clan.attacks ?? 0]
                ]" :key="label">
                  <dt class="text-sm">{{ label }}</dt>
                  <dd class="num text-2xl">{{ value }}</dd>
                </div>
              </dl>
            </template>
            <p v-else class="mb-5 text-lg">{{ war ? 'The clan is not in a war right now.' : "War data isn't loading." }}</p>
            <RouterLink to="/wars" class="btn btn-night btn-small mt-auto">Open Wars</RouterLink>
          </div>
        </section>

        <section class="flex flex-col">
          <h2 class="mb-4 text-3xl">Latest announcement</h2>
          <div class="paper flex flex-1 flex-col items-start p-6">
            <template v-if="latestAnnouncement">
              <span class="tag" :class="latestAnnouncement.isPublished ? 'tag-good' : 'tag-wait'">{{ latestAnnouncement.isPublished ? 'Published' : 'Draft' }}</span>
              <h3 class="mt-3 break-words text-xl font-extrabold">{{ latestAnnouncement.title }}</h3>
              <p class="mt-1 line-clamp-3 whitespace-pre-line break-words">{{ latestAnnouncement.content }}</p>
              <p class="mt-3 mb-5 text-sm">{{ published }} published, {{ announcements.length - published }} in draft</p>
            </template>
            <p v-else class="mb-5 text-lg">Nothing announced yet. Tell the clan about the next war or event.</p>
            <RouterLink to="/admin/announcements" class="btn btn-gold btn-small mt-auto">Manage announcements</RouterLink>
          </div>
        </section>
      </div>
    </template>
  </AdminLayout>
</template>

<style scoped>
.war {
  border: 2px solid var(--color-ink);
  background: linear-gradient(120deg, var(--color-crimson-deep), var(--color-crimson));
}
</style>

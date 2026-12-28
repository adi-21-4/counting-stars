<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMembers } from '../services/api'
import { Search } from 'lucide-vue-next'
import GameIcon from '../components/GameIcon.vue'
import LoadError from '../components/LoadError.vue'
import PageHeader from '../components/PageHeader.vue'
import TownHall from '../components/TownHall.vue'
import WakingNote from '../components/WakingNote.vue'

const members = ref([])
const loading = ref(true)
const error = ref(false)

const searchQuery = ref('')
const selectedTH = ref('all')
const selectedRole = ref('all')
const sortBy = ref('rank')

/*
|--------------------------------------------------------------------------
| Fetch Members
|--------------------------------------------------------------------------
*/

const fetchMembers = async () => {
  loading.value = true
  error.value = false

  const result = await getMembers()

  if (result.code !== 0) {
    error.value = true
    loading.value = false
    return
  }

  const response = result.data

  if (!response.success) {
    error.value = true
    loading.value = false
    return
  }

  members.value = response.data || []

  loading.value = false
}

/*
|--------------------------------------------------------------------------
| Town Hall Options
|--------------------------------------------------------------------------
*/

const townHallLevels = computed(() => {
  const levels = members.value
    .map(member => member.townHallLevel)
    .filter(level => level != null)

  return [...new Set(levels)].sort((a, b) => b - a)
})

/*
|--------------------------------------------------------------------------
| Filtered + Sorted Members
|--------------------------------------------------------------------------
*/

const filteredMembers = computed(() => {
  let result = [...members.value]

  // Search
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()

    result = result.filter(member =>
      member.name?.toLowerCase().includes(query) ||
      member.tag?.toLowerCase().includes(query)
    )
  }

  // Town Hall filter
  if (selectedTH.value !== 'all') {
    result = result.filter(
      member => String(member.townHallLevel) === selectedTH.value
    )
  }

  // Role filter
  if (selectedRole.value !== 'all') {
    result = result.filter(
      member => member.role === selectedRole.value
    )
  }

  // Sorting
  result.sort((a, b) => {
    if (sortBy.value === 'rank') {
      return (a.clanRank ?? 999) - (b.clanRank ?? 999)
    }

    if (sortBy.value === 'trophies') {
      return (b.trophies ?? 0) - (a.trophies ?? 0)
    }

    if (sortBy.value === 'donations') {
      return (b.donations ?? 0) - (a.donations ?? 0)
    }

    if (sortBy.value === 'townhall') {
      return (b.townHallLevel ?? 0) - (a.townHallLevel ?? 0)
    }

    if (sortBy.value === 'name') {
      return (a.name ?? '').localeCompare(b.name ?? '')
    }

    return 0
  })

  return result
})

/*
|--------------------------------------------------------------------------
| Role Helpers
|--------------------------------------------------------------------------
*/

const roleLabel = role => {
  const roles = {
    leader: 'Leader',
    coLeader: 'Co-Leader',
    admin: 'Elder',
    member: 'Member'
  }

  return roles[role] || role
}

const roleClass = role => {
  const classes = {
    leader: 'text-yellow-400',
    coLeader: 'text-[#ffb08a]',
    admin: 'text-[#a9d8ff]'
  }

  return classes[role] || 'text-slate-400'
}

/*
|--------------------------------------------------------------------------
| League
|--------------------------------------------------------------------------
*/

const leagueName = member => {
  return member.leagueTier?.name || member.league?.name || 'Unranked'
}

/*
|--------------------------------------------------------------------------
| Podium: top three, only while the full roster is in clan rank order
|--------------------------------------------------------------------------
*/

const isFiltered = computed(() =>
  Boolean(searchQuery.value.trim()) ||
  selectedTH.value !== 'all' ||
  selectedRole.value !== 'all'
)

const showPodium = computed(() =>
  !isFiltered.value &&
  sortBy.value === 'rank' &&
  filteredMembers.value.length > 3
)

// Everyone drops to 0 trophies when a league season resets.
const hasTrophies = computed(() => members.value.some(member => member.trophies > 0))

const podium = computed(() => filteredMembers.value.slice(0, 3))

const clearFilters = () => {
  searchQuery.value = ''
  selectedTH.value = 'all'
  selectedRole.value = 'all'
}

/*
|--------------------------------------------------------------------------
| Load Data
|--------------------------------------------------------------------------
*/

onMounted(() => {
  fetchMembers()
})
</script>

<template>
  <div>
    <PageHeader title="Clan members" icon="helmet">
      Meet the players fighting under the Counting Stars banner.
      Browse members, Town Hall levels, trophies and donations.
    </PageHeader>

    <div class="wrap pt-10">
      <!-- LOADING -->
      <div v-if="loading" class="grid gap-2">
        <WakingNote class="mb-2" />
        <div v-for="i in 8" :key="i" class="wait h-20 !rounded-2xl"></div>
      </div>

      <LoadError v-else-if="error" title="Members aren't loading" @retry="fetchMembers" />

      <template v-else>
        <!-- PODIUM -->
        <ol v-if="showPodium" class="podium" aria-label="Top three members">
          <li v-for="(member, index) in podium" :key="member.tag" :class="`place place-${index + 1}`">
            <TownHall :level="member.townHallLevel" class="place-hall" />
            <h2 class="mt-3 w-full truncate text-center text-xl sm:text-2xl">{{ member.name }}</h2>
            <p class="text-sm font-bold" :class="roleClass(member.role)">{{ roleLabel(member.role) }}</p>
            <div class="step">
              <span class="lettering text-4xl leading-none sm:text-6xl">{{ index + 1 }}</span>
              <span v-if="!hasTrophies" class="mt-1 flex flex-col items-center text-center text-xs font-bold leading-tight sm:mt-2 sm:flex-row sm:gap-2 sm:text-base">
                <img
                  v-if="member.leagueTier?.iconUrls?.small"
                  :src="member.leagueTier.iconUrls.small"
                  alt=""
                  class="h-8 w-8 object-contain"
                />
                {{ leagueName(member) }}
              </span>
              <span v-else class="num mt-2 flex items-center gap-1 text-lg sm:text-2xl">
                <GameIcon name="trophy" class="h-6 w-6 sm:h-7 sm:w-7" />
                {{ member.trophies?.toLocaleString() ?? '--' }}
              </span>
            </div>
          </li>
        </ol>

        <!-- FILTERS -->
        <div class="grid grid-cols-2 gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr]" :class="{ 'mt-12': showPodium }">
          <div class="col-span-2 lg:col-span-1">
            <label for="member-search" class="mb-1.5 block font-bold">Search</label>
            <div class="relative">
              <Search class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input id="member-search" v-model="searchQuery" type="search" placeholder="Player name or tag" class="field !pl-11" />
            </div>
          </div>
          <div>
            <label for="member-th" class="mb-1.5 block font-bold">Town Hall</label>
            <select id="member-th" v-model="selectedTH" class="field">
              <option value="all">All Town Halls</option>
              <option v-for="level in townHallLevels" :key="level" :value="String(level)">Town Hall {{ level }}</option>
            </select>
          </div>
          <div>
            <label for="member-role" class="mb-1.5 block font-bold">Role</label>
            <select id="member-role" v-model="selectedRole" class="field">
              <option value="all">All roles</option>
              <option value="leader">Leader</option>
              <option value="coLeader">Co-Leader</option>
              <option value="admin">Elder</option>
              <option value="member">Member</option>
            </select>
          </div>
          <div class="col-span-2 sm:col-span-1">
            <label for="member-sort" class="mb-1.5 block font-bold">Sort by</label>
            <select id="member-sort" v-model="sortBy" class="field">
              <option value="rank">Clan rank</option>
              <option value="trophies">Trophies</option>
              <option value="donations">Donations</option>
              <option value="townhall">Town Hall</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        <p class="mt-5 text-slate-400" aria-live="polite">
          Showing <strong class="text-white">{{ filteredMembers.length }}</strong> of
          <strong class="text-white">{{ members.length }}</strong> members
        </p>

        <!-- EMPTY -->
        <div v-if="filteredMembers.length === 0" class="panel mt-4 px-6 py-12 text-center">
          <h2 class="text-3xl">No members found</h2>
          <p class="mt-2 text-slate-300">Try changing your search or filters.</p>
          <button v-if="isFiltered" type="button" class="btn btn-night mt-6" @click="clearFilters">Clear filters</button>
        </div>

        <!-- ROSTER -->
        <ul v-else class="mt-4 grid gap-2">
          <li v-for="member in filteredMembers" :key="member.tag" class="panel member">
            <span class="num rank" :class="`rank-${member.clanRank}`">
              <span class="sr-only">Clan rank </span>{{ member.clanRank ?? '--' }}
            </span>

            <TownHall :level="member.townHallLevel" class="hall" />

            <div class="who">
              <h3 class="truncate text-lg font-extrabold">{{ member.name }}</h3>
              <p class="truncate text-sm">
                <span class="font-bold" :class="roleClass(member.role)">{{ roleLabel(member.role) }}</span>
                <span class="ml-2 text-slate-400">{{ member.tag }}</span>
              </p>
            </div>

            <div class="league">
              <img
                v-if="member.leagueTier?.iconUrls?.small"
                :src="member.leagueTier.iconUrls.small"
                alt=""
                loading="lazy"
                class="h-9 w-9 shrink-0 object-contain"
              />
              <GameIcon v-else name="shield" class="h-9 w-9" />
              <p class="min-w-0 truncate font-bold">{{ leagueName(member) }}</p>
            </div>

            <dl class="figures">
              <div>
                <dt>Donated</dt>
                <dd class="num">{{ member.donations?.toLocaleString() ?? '--' }}</dd>
              </div>
              <div>
                <dt>Received</dt>
                <dd class="num">{{ member.donationsReceived?.toLocaleString() ?? '--' }}</dd>
              </div>
              <div>
                <dt>Trophies</dt>
                <dd class="num text-yellow-300">{{ member.trophies?.toLocaleString() ?? '--' }}</dd>
              </div>
            </dl>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
.podium {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  max-width: 50rem;
  margin-inline: auto;
}

.place {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.place-1 { order: 2; }
.place-2 { order: 1; }
.place-3 { order: 3; }

.place-hall {
  width: clamp(4.5rem, 14vw, 8rem);
  height: clamp(4.5rem, 14vw, 8rem);
}

.place-1 .place-hall {
  width: clamp(5.5rem, 18vw, 10rem);
  height: clamp(5.5rem, 18vw, 10rem);
}

.place h2 {
  padding-inline: 0.35rem;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin-top: 0.75rem;
  border: 2px solid var(--color-ink);
  color: var(--color-ink);
  box-shadow: inset 0 4px 0 rgb(255 255 255 / 0.4), inset 0 -6px 0 rgb(27 21 49 / 0.18);
}

.place-1 .step { height: 10.5rem; border-radius: 1rem 1rem 0 0; background: #ffc42e; }
.place-2 .step { height: 8.25rem; border-radius: 1rem 0 0 1rem; background: #cdd4e6; }
.place-3 .step { height: 7rem; border-radius: 0 1rem 1rem 0; background: #dd935a; }

.member {
  display: grid;
  grid-template-columns: 2.75rem 3.5rem minmax(0, 1.2fr) minmax(0, 1fr) auto;
  grid-template-areas: "rank hall who league figures";
  align-items: center;
  gap: 0.75rem 1.1rem;
  padding: 0.7rem 1.4rem 0.8rem 0.9rem;
  border-radius: 1rem;
  content-visibility: auto;
  contain-intrinsic-size: auto 5.25rem;
}

.rank {
  grid-area: rank;
  color: var(--color-slate-300);
  font-size: 1.4rem;
  text-align: center;
}

.rank-1 { color: #ffc42e; }
.rank-2 { color: #e6ebf8; }
.rank-3 { color: #f0a870; }

.hall { grid-area: hall; }
.who { grid-area: who; min-width: 0; }

.league {
  grid-area: league;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
}

.figures {
  grid-area: figures;
  display: grid;
  grid-template-columns: repeat(3, 5.25rem);
  text-align: right;
}

.figures dt {
  color: var(--color-slate-400);
  font-size: 0.875rem;
}

.figures dd {
  font-size: 1.3rem;
}

@media (max-width: 899px) {
  .member {
    grid-template-columns: 2rem 3.5rem minmax(0, 1fr);
    grid-template-areas:
      "rank hall who"
      "league league league"
      "figures figures figures";
    padding: 0.9rem 1rem 1rem;
    contain-intrinsic-size: auto 12rem;
  }

  .figures {
    grid-template-columns: repeat(3, 1fr);
    text-align: left;
  }
}
</style>

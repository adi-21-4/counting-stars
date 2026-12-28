<script setup>
import { computed, onMounted, ref } from 'vue'
import GameIcon from '../components/GameIcon.vue'
import LoadError from '../components/LoadError.vue'
import PageHeader from '../components/PageHeader.vue'
import TownHall from '../components/TownHall.vue'
import WakingNote from '../components/WakingNote.vue'

import { useClan } from '../composables/useClan'
import { getMembers, getCurrentWar } from '../services/api'

const loading = ref(true)
const error = ref('')

const { clan, error: clanFailed, fetchClan } = useClan()
const members = ref([])
const war = ref(null)

const averageTownHall = computed(() => {
  if (!members.value.length) return 0

  const total = members.value.reduce(
    (sum, member) => sum + (member.townHallLevel || 0),
    0
  )

  return (total / members.value.length).toFixed(1)
})

const averageTrophies = computed(() => {
  if (!members.value.length) return 0

  const total = members.value.reduce(
    (sum, member) => sum + (member.trophies || 0),
    0
  )

  return Math.round(total / members.value.length)
})

const totalDonations = computed(() => {
  return members.value.reduce(
    (sum, member) => sum + (member.donations || 0),
    0
  )
})

const totalDonationsReceived = computed(() => {
  return members.value.reduce(
    (sum, member) => sum + (member.donationsReceived || 0),
    0
  )
})

const warResult = computed(() => {
  if (!war.value?.clan || !war.value?.opponent) {
    return 'N/A'
  }

  const ourStars = war.value.clan.stars || 0
  const opponentStars = war.value.opponent.stars || 0

  if (ourStars > opponentStars) return 'Victory'
  if (ourStars < opponentStars) return 'Defeat'

  const ourDestruction = war.value.clan.destructionPercentage || 0
  const opponentDestruction =
    war.value.opponent.destructionPercentage || 0

  if (ourDestruction > opponentDestruction) return 'Victory'
  if (ourDestruction < opponentDestruction) return 'Defeat'

  return 'Draw'
})

const averageStarsPerAttack = computed(() => {
  const members = war.value?.clan?.members || []

  let totalAttacks = 0
  let totalAttackStars = 0

  members.forEach(member => {
    const attacks = member.attacks || []

    attacks.forEach(attack => {
      totalAttacks += 1
      totalAttackStars += attack.stars || 0
    })
  })

  if (!totalAttacks) return '0.00'

  return (totalAttackStars / totalAttacks).toFixed(2)
})

const clanStats = computed(() => [
  { title: 'Clan level', value: clan.value?.clanLevel ?? '--', icon: 'castle' },
  { title: 'Members', value: members.value.length, icon: 'helmet' },
  { title: 'Clan points', value: (clan.value?.clanPoints ?? 0).toLocaleString(), icon: 'trophy' },
  // Everyone drops to 0 trophies when a league season resets.
  averageTrophies.value > 0
    ? { title: 'Average trophies', value: averageTrophies.value.toLocaleString(), icon: 'shield' }
    : { title: 'War wins', value: (clan.value?.warWins ?? 0).toLocaleString(), icon: 'swords' }
])

const hasWar = computed(() => Boolean(war.value?.clan?.name) && war.value.state !== 'notInWar')

// A result only exists once the war is over.
const warStats = computed(() => [
  {
    title: war.value?.state === 'warEnded' ? 'Result' : 'Status',
    value: { warEnded: warResult.value, inWar: 'Battle Day', preparation: 'Preparation' }[war.value?.state] || '--',
    icon: 'swords'
  },
  { title: 'Stars', value: war.value?.clan?.stars ?? 0, icon: 'star' },
  {
    title: 'Destruction',
    value: `${Math.round((war.value?.clan?.destructionPercentage ?? 0) * 100) / 100}%`,
    icon: 'target'
  },
  { title: 'Stars per attack', value: averageStarsPerAttack.value, icon: 'flame' }
])

const townHalls = computed(() => {
  const counts = new Map()

  members.value.forEach(({ townHallLevel }) => {
    if (townHallLevel) counts.set(townHallLevel, (counts.get(townHallLevel) || 0) + 1)
  })

  return [...counts].sort((a, b) => b[0] - a[0])
})

const fetchStats = async () => {
  loading.value = true
  error.value = ''

  try {
    const [, membersResponse, warResponse] =
      await Promise.all([
        fetchClan(),
        getMembers(),
        getCurrentWar()
      ])

    if (membersResponse.code === 0) {
      members.value = membersResponse.data?.data || []
    }

    if (warResponse.code === 0) {
      war.value = warResponse.data?.data
    }

    if (
      clanFailed.value &&
      membersResponse.code !== 0 &&
      warResponse.code !== 0
    ) {
      error.value = 'Unable to load clan statistics.'
    }
  } catch (err) {
    console.error('Failed to load stats:', err)
    error.value = 'Unable to load clan statistics.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)
</script>

<template>
  <div>
    <PageHeader title="Clan statistics" icon="trophy">
      A live overview of our clan's performance, members, donations, trophies and war activity.
    </PageHeader>

    <div class="wrap pt-10">
      <!-- LOADING -->
      <div v-if="loading" class="grid gap-4">
        <WakingNote />
        <div class="wait h-36 !rounded-3xl"></div>
        <div class="wait h-64 !rounded-3xl"></div>
      </div>

      <LoadError v-else-if="error" title="Clan statistics aren't loading" @retry="fetchStats" />

      <template v-else>
        <!-- CLAN -->
        <dl class="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          <div v-for="stat in clanStats" :key="stat.title" class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <GameIcon :name="stat.icon" class="h-20 w-20" />
            <div>
              <dt class="text-slate-400">{{ stat.title }}</dt>
              <dd class="num text-3xl sm:text-4xl">{{ stat.value }}</dd>
            </div>
          </div>
        </dl>

        <!-- TOWN HALLS -->
        <section v-if="townHalls.length" class="mt-16">
          <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 class="text-4xl">Our Town Halls</h2>
            <p class="text-lg text-slate-300">
              Average level <strong class="num text-2xl font-normal text-white">{{ averageTownHall }}</strong>
            </p>
          </div>
          <ul class="camp mt-6">
            <li v-for="[level, count] in townHalls" :key="level" class="troop">
              <span class="num self-start text-lg">x{{ count }}</span>
              <TownHall :level="level" class="!h-16 !w-16" />
            </li>
          </ul>
        </section>

        <!-- DONATIONS -->
        <section class="mt-16">
          <div class="paper flex flex-col gap-6 p-7 sm:p-10 md:flex-row md:items-center md:gap-10">
            <GameIcon name="coins" class="h-28 w-28 sm:h-36 sm:w-36" />
            <h2 class="flex-1 text-4xl">Donations</h2>
            <dl class="flex flex-wrap gap-x-12 gap-y-5">
              <div>
                <dt class="font-bold text-bark">Total donated</dt>
                <dd class="num text-5xl">{{ totalDonations.toLocaleString() }}</dd>
              </div>
              <div>
                <dt class="font-bold text-bark">Total received</dt>
                <dd class="num text-5xl">{{ totalDonationsReceived.toLocaleString() }}</dd>
              </div>
            </dl>
          </div>
        </section>

        <!-- WAR -->
        <section class="mt-16">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <h2 class="text-4xl">Latest war</h2>
            <RouterLink v-if="hasWar" to="/wars" class="btn btn-night btn-small">View every attack</RouterLink>
          </div>
          <dl v-if="hasWar" class="war mt-6">
            <div v-for="stat in warStats" :key="stat.title">
              <GameIcon :name="stat.icon" class="h-14 w-14" />
              <dt class="mt-3 font-bold text-[#ffd9cf]">{{ stat.title }}</dt>
              <dd class="num text-3xl">{{ stat.value }}</dd>
            </div>
          </dl>
          <p v-else class="mt-4 text-lg text-slate-300">Counting Stars is not in a war right now.</p>
        </section>

        <!-- CLAN CAPITAL -->
        <section class="mt-16 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
          <GameIcon name="capital" class="h-36 w-36" />
          <div>
            <h2 class="text-4xl">Clan Capital</h2>
            <dl class="mt-4 flex flex-wrap gap-x-12 gap-y-4">
              <div>
                <dt class="text-slate-400">Capital Hall</dt>
                <dd class="num text-3xl">Level {{ clan?.clanCapital?.capitalHallLevel || '--' }}</dd>
              </div>
              <div>
                <dt class="text-slate-400">Capital points</dt>
                <dd class="num text-3xl">{{ (clan?.clanCapitalPoints ?? 0).toLocaleString() }}</dd>
              </div>
              <div>
                <dt class="text-slate-400">Location</dt>
                <dd class="num text-3xl">{{ clan?.location?.name || 'International' }}</dd>
              </div>
            </dl>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.camp {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.25rem, 1fr));
  gap: 0.6rem;
}

/* Unit slots, like an army camp */
.troop {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem 0.7rem 0.9rem;
  border: 2px solid #0c1530;
  border-radius: 0.9rem;
  background: linear-gradient(#5f7cc4, #3c5597);
  box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.25);
}

.war {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 1.75rem;
  padding: clamp(1.5rem, 4vw, 2.5rem);
  border: 2px solid var(--color-ink);
  border-radius: 1.25rem;
  background: linear-gradient(115deg, var(--color-crimson-deep), var(--color-crimson));
}
</style>

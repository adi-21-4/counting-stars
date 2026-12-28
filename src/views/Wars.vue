<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCurrentWar } from '../services/api'
import GameIcon from '../components/GameIcon.vue'
import LoadError from '../components/LoadError.vue'
import PageHeader from '../components/PageHeader.vue'
import TownHall from '../components/TownHall.vue'
import WakingNote from '../components/WakingNote.vue'
import WarStars from '../components/WarStars.vue'

const war = ref(null)
const loading = ref(true)
const error = ref(false)

/*
|--------------------------------------------------------------------------
| Fetch War
|--------------------------------------------------------------------------
*/

const fetchWar = async () => {
  loading.value = true
  error.value = false

  const result = await getCurrentWar()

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

  war.value = response.data
  loading.value = false
}

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const warStatus = computed(() => {
  if (!war.value) return 'Unknown'

  if (war.value.state === 'warEnded') {
    return 'War Ended'
  }

  if (war.value.state === 'inWar') {
    return 'Battle Day'
  }

  if (war.value.state === 'preparation') {
    return 'Preparation Day'
  }

  return war.value.state
})

const warResult = computed(() => {
  if (!war.value?.clan || !war.value?.opponent) {
    return null
  }

  if (war.value.clan.stars > war.value.opponent.stars) {
    return 'Victory'
  }

  if (war.value.clan.stars < war.value.opponent.stars) {
    return 'Defeat'
  }

  if (
    war.value.clan.destructionPercentage >
    war.value.opponent.destructionPercentage
  ) {
    return 'Victory'
  }

  if (
    war.value.clan.destructionPercentage <
    war.value.opponent.destructionPercentage
  ) {
    return 'Defeat'
  }

  return 'Draw'
})

// A result only exists once the war is over.
const resultLabel = computed(() => {
  if (war.value?.state === 'warEnded') return warResult.value

  if (war.value?.state === 'inWar') {
    return {
      Victory: 'We are ahead',
      Defeat: 'We are behind',
      Draw: 'All level'
    }[warResult.value]
  }

  return null
})

const sides = computed(() => [
  { key: 'us', clan: war.value.clan },
  { key: 'them', clan: war.value.opponent }
])

const percent = value => `${Math.round((value || 0) * 100) / 100}%`

const attacksUsed = clan => {
  return clan?.attacks ?? 0
}

const attacksAvailable = clan => {
  if (!clan || !war.value) return 0

  const total = war.value.teamSize * war.value.attacksPerMember

  return Math.max(total - attacksUsed(clan), 0)
}

const averageStars = clan => {
  if (!clan?.members?.length) return '0.00'

  let totalStars = 0
  let totalAttacks = 0

  clan.members.forEach(member => {
    member.attacks?.forEach(attack => {
      totalStars += attack.stars || 0
      totalAttacks++
    })
  })

  if (totalAttacks === 0) return '0.00'

  return (totalStars / totalAttacks).toFixed(2)
}

/*
|--------------------------------------------------------------------------
| Sorted Members
|--------------------------------------------------------------------------
*/

const clanMembers = computed(() => {
  if (!war.value?.clan?.members) {
    return []
  }

  return [...war.value.clan.members].sort(
    (a, b) => a.mapPosition - b.mapPosition
  )
})

/*
|--------------------------------------------------------------------------
| Load
|--------------------------------------------------------------------------
*/

onMounted(() => {
  fetchWar()
})
</script>

<template>
  <div>
    <PageHeader title="Clan wars" icon="swords">
      Track our latest war performance, attacks, stars and destruction.
    </PageHeader>

    <div class="wrap pt-10">
      <!-- LOADING -->
      <div v-if="loading" class="grid gap-4">
        <WakingNote />
        <div class="wait h-80 !rounded-3xl"></div>
        <div class="wait h-24 !rounded-3xl"></div>
      </div>

      <LoadError v-else-if="error" title="War data isn't loading" @retry="fetchWar" />

      <template v-else-if="war">
        <!-- NOT IN WAR -->
        <div v-if="war.state === 'notInWar'" class="panel flex flex-col items-center px-6 py-14 text-center">
          <GameIcon name="shield" class="h-32 w-32" />
          <h2 class="mt-5 text-4xl">No active war</h2>
          <p class="mt-3 max-w-[48ch] text-lg text-slate-300">
            Counting Stars is currently not participating in a war. Check back when the next war begins.
          </p>
        </div>

        <template v-else>
          <!-- SCOREBOARD -->
          <section class="score" aria-label="War score">
            <div v-for="side in sides" :key="side.key" :class="['side', side.key]">
              <div class="side-name">
                <img
                  v-if="side.clan.badgeUrls?.medium"
                  :src="side.clan.badgeUrls.medium"
                  alt=""
                  class="h-16 w-16 object-contain sm:h-24 sm:w-24"
                />
                <div class="min-w-0">
                  <h2 class="lettering text-xl leading-tight sm:text-3xl">{{ side.clan.name }}</h2>
                  <p class="font-bold">Level {{ side.clan.clanLevel }}</p>
                </div>
              </div>

              <p class="stars">
                <GameIcon name="star" class="h-14 w-14 sm:h-24 sm:w-24" />
                <span class="lettering text-6xl leading-none sm:text-8xl">{{ side.clan.stars ?? 0 }}</span>
                <span class="sr-only"> stars</span>
              </p>

              <div class="mt-5">
                <p class="flex flex-wrap justify-between gap-x-3 font-bold">
                  <span>Destruction</span>
                  <span class="num text-xl">{{ percent(side.clan.destructionPercentage) }}</span>
                </p>
                <div class="bar mt-1.5">
                  <span :style="{ transform: `scaleX(${(side.clan.destructionPercentage || 0) / 100})` }"></span>
                </div>
              </div>
            </div>

            <div class="status">
              <p class="num text-xl sm:text-3xl">{{ resultLabel || warStatus }}</p>
              <p class="text-sm font-bold sm:text-base">
                <template v-if="resultLabel">{{ warStatus }}, </template>{{ war.teamSize }} vs {{ war.teamSize }}
              </p>
            </div>
          </section>

          <!-- ATTACK COUNTS -->
          <dl class="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
            <div>
              <dt class="text-slate-400">Attacks used</dt>
              <dd class="num mt-1 text-4xl">{{ attacksUsed(war.clan) }}</dd>
            </div>
            <div>
              <dt class="text-slate-400">Attacks remaining</dt>
              <dd class="num mt-1 text-4xl">{{ attacksAvailable(war.clan) }}</dd>
            </div>
            <div>
              <dt class="text-slate-400">Average stars</dt>
              <dd class="num mt-1 text-4xl">{{ averageStars(war.clan) }}</dd>
            </div>
            <div>
              <dt class="text-slate-400">Enemy attacks</dt>
              <dd class="num mt-1 text-4xl">{{ attacksUsed(war.opponent) }}</dd>
            </div>
          </dl>

          <!-- MEMBER PERFORMANCE -->
          <section class="mt-16">
            <h2 class="text-4xl">Member performance</h2>
            <p class="mt-2 text-slate-300">Individual attacks from the latest war.</p>

            <ul class="mt-6 grid gap-2">
              <li v-for="member in clanMembers" :key="member.tag" class="panel fighter">
                <div class="flex min-w-0 items-center gap-4">
                  <span class="num w-7 shrink-0 text-center text-xl text-slate-300">
                    <span class="sr-only">Map position </span>{{ member.mapPosition }}
                  </span>
                  <TownHall :level="member.townhallLevel" />
                  <h3 class="min-w-0 truncate text-lg font-extrabold">{{ member.name }}</h3>
                </div>

                <div v-for="slot in war.attacksPerMember || 2" :key="slot" class="attack">
                  <template v-if="member.attacks?.[slot - 1]">
                    <span class="sr-only">Attack {{ slot }}: </span>
                    <WarStars :count="member.attacks[slot - 1].stars" />
                    <span class="num text-xl">{{ member.attacks[slot - 1].destructionPercentage }}%</span>
                  </template>
                  <span v-else class="text-slate-400">No attack {{ slot }}</span>
                </div>
              </li>
            </ul>
          </section>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
.score {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  border: 2px solid var(--color-ink);
  border-radius: 1.5rem;
}

.side {
  min-width: 0;
  padding: clamp(1rem, 3.5vw, 2.5rem) clamp(1rem, 3.5vw, 2.5rem) 7.75rem;
}

.us { background: linear-gradient(#2f6cc4, #1f4b95); }
.them { background: linear-gradient(#a83a33, #7a2229); }

.side-name {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stars {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.them .side-name { flex-direction: row-reverse; text-align: right; }
.them .stars { flex-direction: row-reverse; }

.bar > span { background: linear-gradient(#ffe07a, #ffc42e 50%, #f3a017 50%); }
.them .bar > span { transform-origin: right; }

.status {
  position: absolute;
  bottom: 1.25rem;
  left: 50%;
  min-width: min(17rem, 80%);
  padding: 0.6rem 1.75rem 0.75rem;
  border: 2px solid var(--color-ink);
  border-radius: 0.9rem;
  background: var(--color-paper);
  color: var(--color-ink);
  box-shadow: inset 0 0 0 4px var(--color-paper-deep);
  text-align: center;
  transform: translateX(-50%);
}

.fighter {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 11rem 11rem;
  align-items: center;
  gap: 0.75rem 1.5rem;
  padding: 0.7rem 1.25rem 0.8rem 0.9rem;
  border-radius: 1rem;
}

.attack {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

@media (max-width: 639px) {
  .side-name,
  .them .side-name {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .them .side-name { align-items: flex-end; }

  .side-name h2 {
    display: flex;
    align-items: center;
    min-height: 3rem;
  }

  .stars { gap: 0.35rem; margin-top: 1rem; }

  .fighter { grid-template-columns: 1fr 1fr; }
  .fighter > :first-child { grid-column: 1 / -1; }
  .attack { gap: 0.4rem; }
}
</style>

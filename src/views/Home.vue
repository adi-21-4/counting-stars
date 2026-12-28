<script setup>
import { computed, onMounted, ref } from 'vue'
import { Check, Copy, MapPin } from 'lucide-vue-next'
import { getAnnouncements } from '../services/api'
import { useClan } from '../composables/useClan'
import GameIcon from '../components/GameIcon.vue'
import LoadError from '../components/LoadError.vue'
import VillageScene from '../components/VillageScene.vue'
import WakingNote from '../components/WakingNote.vue'

const CLAN_TAG = '#29QCLVURL'

const { clan, loading, error, fetchClan } = useClan()

const announcements = ref([])
const announcementsLoading = ref(true)
const announcementsError = ref(false)

const number = value => (value != null ? value.toLocaleString() : '--')

const stats = computed(() => [
  { title: 'Clan level', value: number(clan.value?.clanLevel), icon: 'castle' },
  { title: 'Members', value: `${clan.value?.members ?? '--'} / 50`, icon: 'helmet' },
  { title: 'War wins', value: number(clan.value?.warWins), icon: 'swords' },
  { title: 'Clan points', value: number(clan.value?.clanPoints), icon: 'trophy' }
])

const fetchAnnouncements = async () => {
  announcementsLoading.value = true
  announcementsError.value = false

  const result = await getAnnouncements()

  if (result.code !== 0 || !result.data?.success) {
    announcementsError.value = true
  } else {
    announcements.value = result.data.announcements || []
  }

  announcementsLoading.value = false
}

const formatAnnouncementDate = dateString =>
  dateString
    ? new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : ''

const categories = {
  general: { label: 'General', icon: 'scroll' },
  war: { label: 'War', icon: 'swords' },
  cwl: { label: 'CWL', icon: 'trophy' },
  recruitment: { label: 'Recruitment', icon: 'helmet' },
  event: { label: 'Event', icon: 'star' },
  important: { label: 'Important', icon: 'flame' }
}
const category = name => categories[name] || categories.general

const copied = ref(false)
const copyTag = async () => {
  try {
    await navigator.clipboard.writeText(CLAN_TAG)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1800)
  } catch {
    // Clipboard blocked: the tag is still visible to copy by hand.
  }
}

onMounted(() => {
  if (!clan.value) fetchClan()
  fetchAnnouncements()
})
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="hero">
      <VillageScene />

      <div class="wrap hero-copy">
        <div class="hero-text">
          <h1 class="lettering hero-title">Counting Stars</h1>
          <p class="hero-lead">
            A competitive Clash of Clans community focused on wars, Clan Games, Clan Capital and
            building a strong team together.
          </p>
          <div class="hero-actions">
            <RouterLink to="/join" class="btn btn-gold">Join the clan</RouterLink>
            <button type="button" class="btn btn-night" :aria-label="`Copy clan tag ${CLAN_TAG}`" @click="copyTag">
              {{ copied ? 'Tag copied' : CLAN_TAG }}
              <Check v-if="copied" class="h-5 w-5" aria-hidden="true" />
              <Copy v-else class="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div class="battlement"></div>
    </section>

    <!-- CLAN NUMBERS -->
    <section class="wrap pt-8" aria-label="Clan at a glance">
      <dl class="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 lg:grid-cols-4">
        <div v-for="stat in stats" :key="stat.title" class="hud">
          <GameIcon :name="stat.icon" class="hud-icon" />
          <div class="hud-bar">
            <dt class="text-sm font-bold text-slate-300">{{ stat.title }}</dt>
            <dd class="num text-xl sm:text-3xl">
              <span v-if="loading" class="wait my-1 block h-6 w-16"></span>
              <template v-else>{{ stat.value }}</template>
            </dd>
          </div>
        </div>
      </dl>
      <WakingNote v-if="loading" class="mt-6" />
      <LoadError v-if="error" class="mt-8" title="Live clan data isn't loading" @retry="fetchClan" />
    </section>

    <!-- WAR CENTER -->
    <section class="wrap mt-20">
      <div class="war">
        <div class="relative z-10 max-w-xl">
          <h2 class="lettering text-4xl sm:text-5xl">Battle ready</h2>
          <p class="mt-4 text-lg text-white">Follow our clan's war activity and performance.</p>

          <dl class="mt-8 flex flex-wrap items-end gap-x-10 gap-y-6">
            <div>
              <dt class="font-bold text-[#ffd9cf]">War wins</dt>
              <dd class="lettering text-7xl leading-none sm:text-8xl">{{ clan?.warWins ?? '--' }}</dd>
            </div>
            <div>
              <dt class="font-bold text-[#ffd9cf]">Win streak</dt>
              <dd class="num flex items-center gap-2 text-4xl">
                <GameIcon name="flame" class="h-10 w-10" />
                {{ clan?.warWinStreak ?? '--' }}
              </dd>
            </div>
            <div>
              <dt class="font-bold text-[#ffd9cf]">War league</dt>
              <dd class="num text-2xl leading-10">{{ clan?.warLeague?.name ?? '--' }}</dd>
            </div>
          </dl>

          <RouterLink to="/wars" class="btn btn-gold mt-9">View current war</RouterLink>
        </div>
        <GameIcon name="swords" class="war-art" />
      </div>
    </section>

    <!-- ANNOUNCEMENTS -->
    <section v-if="announcements.length || announcementsError" class="wrap mt-20">
      <h2 class="text-4xl sm:text-5xl">Latest announcements</h2>

      <p v-if="announcementsError" class="mt-4 text-slate-300">
        Announcements are currently unavailable.
      </p>

      <div v-else class="board mt-7">
        <article
          v-for="announcement in announcements.slice(0, 3)"
          :key="announcement.id"
          class="notice"
        >
          <div class="flex items-center gap-3">
            <GameIcon :name="category(announcement.category).icon" class="h-12 w-12" />
            <p class="text-sm font-bold leading-snug text-bark">
              {{ category(announcement.category).label }}<br />
              <time :datetime="announcement.createdAt">{{ formatAnnouncementDate(announcement.createdAt) }}</time>
            </p>
          </div>
          <h3 class="mt-4 font-display text-2xl leading-tight">{{ announcement.title }}</h3>
          <p class="mt-2 whitespace-pre-wrap leading-relaxed">{{ announcement.content }}</p>
        </article>
      </div>
    </section>

    <!-- ABOUT AND CAPITAL -->
    <section v-if="clan" class="wrap mt-20 grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
      <div>
        <h2 class="text-4xl sm:text-5xl">About the clan</h2>
        <p class="mt-5 max-w-[62ch] text-xl leading-relaxed text-slate-300">
          {{ clan.description || 'No clan description available.' }}
        </p>
        <ul v-if="clan.labels?.length || clan.location?.name" class="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-bold">
          <li v-if="clan.location?.name" class="flex items-center gap-2">
            <MapPin class="h-6 w-6 text-yellow-400" aria-hidden="true" />
            {{ clan.location.name }}
          </li>
          <li v-for="label in clan.labels" :key="label.id" class="flex items-center gap-2">
            <img v-if="label.iconUrls?.small" :src="label.iconUrls.small" alt="" class="h-7 w-7" />
            <GameIcon v-else name="star" class="h-6 w-6" />
            {{ label.name }}
          </li>
        </ul>
      </div>

      <div class="flex items-start gap-5">
        <GameIcon name="capital" class="h-28 w-28 sm:h-36 sm:w-36" />
        <div class="min-w-0 flex-1">
          <h2 class="text-3xl">Clan Capital</h2>
          <p class="mt-1 text-lg text-slate-300">{{ clan.capitalLeague?.name ?? 'No league yet' }}</p>
          <dl class="mt-4 grid gap-4">
            <div>
              <dt class="text-slate-400">Capital points</dt>
              <dd class="num text-2xl">{{ number(clan.clanCapitalPoints) }}</dd>
            </div>
            <div>
              <dt class="text-slate-400">Builder Base points</dt>
              <dd class="num text-2xl">{{ number(clan.clanBuilderBasePoints) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <!-- RECRUITMENT -->
    <section class="wrap mt-24">
      <div class="paper recruit">
        <div class="recruit-art" aria-hidden="true">
          <img src="/townhalls/17.webp" alt="" width="256" height="256" />
          <img src="/townhalls/19.webp" alt="" width="256" height="256" />
          <img src="/townhalls/18.webp" alt="" width="256" height="256" />
        </div>
        <div>
          <h2 class="text-4xl leading-tight sm:text-5xl">Ready to join Counting Stars?</h2>
          <p class="mt-4 max-w-[56ch] text-lg leading-relaxed">
            Looking for an active clan that participates in wars, Clan Games and Clan Capital?
            Check our requirements and send us your application.
          </p>
          <RouterLink to="/join" class="btn btn-green mt-7">Join the clan</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  height: clamp(36rem, calc(100svh - 11rem), 54rem);
  background: linear-gradient(#14245a, #29478f 42%, #5a74bd 72%, #e6a184 100%);
}

.hero-copy {
  position: relative;
  display: flex;
  align-items: center;
  height: 88%;
  pointer-events: none;
}

.hero-text {
  max-width: 31rem;
}

.hero-text :is(a, button) {
  pointer-events: auto;
}

.hero-title {
  font-size: clamp(3.6rem, 8.4vw, 6rem);
  line-height: 0.92;
}

.hero-lead {
  margin-top: 1.5rem;
  max-width: min(44ch, 37vw);
  color: #fff;
  font-size: 1.2rem;
  font-weight: 600;
  line-height: 1.55;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.battlement {
  position: absolute;
  inset: auto 0 -1px;
  height: 1.5rem;
  background: conic-gradient(from 90deg at 50% 50%, var(--color-slate-950) 180deg, transparent 0 270deg, var(--color-slate-950) 0) 0 0 / 5rem 100% repeat-x;
  pointer-events: none;
}

@media (max-width: 899px) {
  .hero {
    height: clamp(40rem, calc(100svh - 6rem), 52rem);
  }

  .hero-copy {
    align-items: flex-start;
    height: auto;
    padding-top: 1.75rem;
  }

  .hero-text {
    max-width: 36rem;
  }

  .hero-title {
    font-size: clamp(3rem, 15vw, 5rem);
  }

  .hero-lead {
    margin-top: 1rem;
    max-width: 44ch;
    font-size: 1.05rem;
  }

  .hero-actions {
    margin-top: 1.1rem;
  }
}

/* Resource bars, like the counters along the top of the game */
.hud {
  display: flex;
  align-items: center;
}

.hud-icon {
  position: relative;
  z-index: 1;
  width: clamp(3.4rem, 7vw, 5rem);
  height: auto;
}

.hud-bar {
  flex: 1;
  min-width: 0;
  margin-left: -1.4rem;
  padding: 0.55rem 0.5rem 0.65rem 1.9rem;
  border: 2px solid #0c1530;
  border-radius: 0.9rem;
  background: var(--color-slate-900);
  box-shadow: inset 0 3px 0 rgb(8 13 34 / 0.35);
}

.war {
  position: relative;
  overflow: hidden;
  padding: clamp(1.75rem, 5vw, 4rem);
  border: 2px solid var(--color-ink);
  border-radius: 1.5rem;
  background: linear-gradient(115deg, var(--color-crimson-deep), var(--color-crimson) 60%, #a83a33);
  box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.16), inset 0 -5px 0 rgb(40 8 18 / 0.4);
}

.war-art {
  position: absolute;
  right: 5%;
  top: 50%;
  width: clamp(16rem, 32vw, 26rem);
  height: auto;
  transform: translateY(-50%);
}

@media (max-width: 899px) {
  .war-art {
    top: 1rem;
    right: 1rem;
    width: 5.5rem;
    transform: none;
  }

  .war :is(h2, h2 + p) {
    padding-right: 5rem;
  }
}

/* Wooden notice board */
.board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  align-items: start;
  gap: clamp(1rem, 2.5vw, 1.75rem);
  padding: clamp(1rem, 3vw, 2rem);
  border: 2px solid var(--color-ink);
  border-radius: 1.25rem;
  background: repeating-linear-gradient(#8a5632 0 4.4rem, #6b3f22 4.4rem 4.55rem, #935d37 4.55rem 9rem, #6b3f22 9rem 9.15rem);
  box-shadow: inset 0 0 0 7px #a86d42, inset 0 0 0 9px #57331b;
}

.notice {
  height: 100%;
  padding: 1.4rem;
  border-radius: 0.4rem;
  background: var(--color-paper);
  color: var(--color-ink);
  box-shadow: 0 6px 12px rgb(35 16 5 / 0.45);
}

.recruit {
  display: grid;
  align-items: center;
  gap: 2rem;
  padding: clamp(1.75rem, 5vw, 3.5rem);
}

.recruit-art {
  display: flex;
  justify-content: center;
}

.recruit-art img {
  width: 34%;
  height: auto;
  margin-inline: -2%;
}

.recruit-art img:nth-child(2) {
  position: relative;
  width: 42%;
  z-index: 1;
}

@media (min-width: 900px) {
  .recruit {
    grid-template-columns: 1fr 1.25fr;
    gap: 3.5rem;
  }
}
</style>

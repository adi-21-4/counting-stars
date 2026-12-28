<script setup>

import { nextTick, onMounted, ref } from 'vue'

import api, { getClanSettings } from '../services/api'

import { Send } from 'lucide-vue-next'
import GameIcon from '../components/GameIcon.vue'
import PageHeader from '../components/PageHeader.vue'
import { currentLeagueName, leagues } from '../data/leagues'
import TownHall from '../components/TownHall.vue'
import WakingNote from '../components/WakingNote.vue'

const lookingFor = [
  {
    icon: 'flame',
    title: 'Active Players',
    text: 'Players who regularly participate in clan activities and keep their accounts active.'
  },
  {
    icon: 'swords',
    title: 'War Participation',
    text: 'Be prepared to participate in wars and use your attacks responsibly.'
  },
  {
    icon: 'helmet',
    title: 'Team Player',
    text: 'Respectful communication and cooperation with other clan members are important.'
  },
  {
    icon: 'trophy',
    title: 'Competitive Spirit',
    text: 'We value players who want to improve and contribute to the clan.'
  }
]

const form = ref({

  playerName: '',

  playerTag: '',

  townHallLevel: '',

  league: '',

  age: '',

  discord: '',

  reason: ''

})

const clanSettings = ref(null)

const settingsLoading = ref(true)

const settingsError = ref('')

const submitted = ref(false)

const submitting = ref(false)

const application = ref(null)

const error = ref('')

const fetchClanSettings = async () => {

  settingsLoading.value = true

  settingsError.value = ''

  const result = await getClanSettings()

  if (result.code === 0) {

    clanSettings.value = result.data?.settings || null

  } else {

    settingsError.value =

      'Unable to load current clan requirements.'

  }

  settingsLoading.value = false

}


const leagueRank = Object.fromEntries(
  leagues.map((league, index) => [league, index + 1])
)

const isLeagueEligible = (playerLeague, minimumLeague) => {
  const playerRank = leagueRank[currentLeagueName(playerLeague)]
  const minimumRank = leagueRank[currentLeagueName(minimumLeague)]

  if (!playerRank || !minimumRank) {
    return false
  }

  return playerRank >= minimumRank
}

const submitApplication = async () => {

  error.value = ''

  if (

    !form.value.playerName ||

    !form.value.playerTag ||

    !form.value.townHallLevel ||

    !form.value.league ||

    !form.value.age ||

    !form.value.reason

  ) {

    error.value = 'Please fill in all required fields.'

    return

  }

  if (
    clanSettings.value &&
    Number(form.value.townHallLevel) < Number(clanSettings.value.minTownHall)
  ) {
    error.value =
      `Your Town Hall must be at least TH${clanSettings.value.minTownHall}.`
    return
  }

  if (
    clanSettings.value &&
    !isLeagueEligible(
      form.value.league,
      clanSettings.value.minLeague
    )
  ) {
    error.value =
      `Your Ranked League must be at least ${currentLeagueName(clanSettings.value.minLeague)}.`
    return
  }

  submitting.value = true

  try {

    const response = await api.post(

      '/applications',

      form.value

    )

    if (response.data.success) {

      submitted.value = true

      // The form collapses, so bring the confirmation into view.
      await nextTick()
      application.value?.scrollIntoView({ block: 'center' })

    }

  } catch (err) {

    console.error('Application submission failed:', err)

    error.value =

      err.response?.data?.error ||

      'Unable to submit your application. Please try again.'

  } finally {

    submitting.value = false

  }

}

const resetForm = () => {

  form.value = {

    playerName: '',

    playerTag: '',

    townHallLevel: '',

    league: '',

    age: '',

    discord: '',

    reason: ''

  }

  submitted.value = false

  error.value = ''

}

onMounted(fetchClanSettings)
</script>

<template>
  <div>
    <PageHeader title="Join the clan" icon="scroll">
      Looking for an active and competitive clan? Tell us about yourself and send an application to
      Counting Stars.
    </PageHeader>

    <div class="wrap grid gap-14 pt-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <!-- WHAT WE ASK FOR -->
      <div>
        <section>
          <h2 class="text-4xl">Current requirements</h2>

          <div v-if="settingsLoading" class="mt-5 grid gap-3">
            <div class="wait h-28 !rounded-2xl"></div>
            <WakingNote />
          </div>

          <p v-else-if="settingsError || !clanSettings" class="mt-4 text-lg text-slate-300">
            {{ settingsError || 'No requirements have been published yet.' }}
          </p>

          <template v-else>
            <dl class="mt-5 grid gap-4">
              <div class="ask">
                <TownHall :level="clanSettings.minTownHall" plain class="!h-16 !w-16" />
                <div>
                  <dt>Minimum Town Hall</dt>
                  <dd class="num">Town Hall {{ clanSettings.minTownHall }}</dd>
                </div>
              </div>
              <div class="ask">
                <GameIcon name="shield" class="h-16 w-16" />
                <div>
                  <dt>Minimum Ranked League</dt>
                  <dd class="num">{{ currentLeagueName(clanSettings.minLeague) || 'Not specified' }}</dd>
                </div>
              </div>
              <div class="ask">
                <GameIcon name="coins" class="h-16 w-16" />
                <div>
                  <dt>Expected donations</dt>
                  <dd class="num">{{ Number(clanSettings.minimumDonations || 0).toLocaleString() }}</dd>
                </div>
              </div>
              <div v-if="clanSettings.warParticipationRequired" class="ask">
                <GameIcon name="swords" class="h-16 w-16" />
                <div>
                  <dt>War participation</dt>
                  <dd class="num">Required</dd>
                </div>
              </div>
            </dl>
            <p class="mt-6 whitespace-pre-line leading-relaxed text-slate-300">{{ clanSettings.recruitmentRequirements || 'No additional requirements have been specified.' }}</p>
          </template>
        </section>

        <section class="mt-14">
          <h2 class="text-4xl">What we're looking for</h2>
          <ul class="mt-6 grid gap-6">
            <li v-for="item in lookingFor" :key="item.title" class="flex gap-4">
              <GameIcon :name="item.icon" class="h-12 w-12" />
              <div>
                <h3 class="text-lg font-extrabold">{{ item.title }}</h3>
                <p class="max-w-[48ch] leading-relaxed text-slate-300">{{ item.text }}</p>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <!-- APPLICATION -->
      <section ref="application" class="paper h-fit p-6 sm:p-9">
        <!-- Closed -->
        <div v-if="!settingsLoading && clanSettings && !clanSettings.recruitmentOpen" class="message">
          <GameIcon name="lock" class="h-32 w-32" />
          <h2 class="mt-6 text-4xl">Recruitment is currently closed</h2>
          <p class="mt-3 max-w-[44ch] text-lg">
            Counting Stars is not accepting new applications right now. Please check back later.
          </p>
        </div>

        <!-- Sent -->
        <div v-else-if="submitted" class="message" role="status">
          <GameIcon name="star" class="h-32 w-32" />
          <h2 class="mt-6 text-4xl">Application submitted</h2>
          <p class="mt-3 max-w-[44ch] text-lg">
            Thanks for applying to Counting Stars. Your application has been received by the clan leadership team.
          </p>
          <button type="button" class="btn btn-gold mt-7" @click="resetForm">Submit another application</button>
        </div>

        <!-- Form -->
        <form v-else class="grid gap-5" @submit.prevent="submitApplication">
          <div>
            <h2 class="text-4xl">Your application</h2>
            <p class="mt-2 leading-relaxed">
              Clan leadership reviews your details before deciding whether to invite you.
              Fields marked with * are required.
            </p>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label for="player-name">Player name *</label>
              <input id="player-name" v-model="form.playerName" type="text" autocomplete="off" placeholder="e.g. Athena" class="field" />
            </div>
            <div>
              <label for="player-tag">Player tag *</label>
              <input id="player-tag" v-model="form.playerTag" type="text" autocomplete="off" autocapitalize="characters" placeholder="e.g. #ABC123" class="field" />
            </div>
          </div>

          <div class="grid gap-5 sm:grid-cols-[1fr_1.4fr_0.8fr]">
            <div>
              <label for="town-hall">Town Hall *</label>
              <select id="town-hall" v-model="form.townHallLevel" class="field">
                <option value="">Select</option>
                <option v-for="level in 19" :key="level" :value="level">TH{{ level }}</option>
              </select>
            </div>
            <div>
              <label for="league">Ranked League *</label>
              <select id="league" v-model="form.league" class="field">
                <option value="">Select</option>
                <option v-for="league in leagues" :key="league" :value="league">{{ league }}</option>
              </select>
            </div>
            <div>
              <label for="age">Age *</label>
              <input id="age" v-model="form.age" type="number" min="13" inputmode="numeric" class="field" />
            </div>
          </div>

          <div>
            <label for="discord">Discord username</label>
            <input id="discord" v-model="form.discord" type="text" autocomplete="off" placeholder="e.g. player123" class="field" />
          </div>

          <div>
            <label for="reason">Why do you want to join? *</label>
            <textarea
              id="reason"
              v-model="form.reason"
              rows="5"
              placeholder="Tell us a little about yourself, your war experience and why you want to join..."
              class="field resize-y"
            ></textarea>
          </div>

          <p v-if="error" role="alert" class="rounded-xl border-2 border-[#a3261d] bg-[#fbdcd2] px-4 py-3 font-bold text-[#7a1710]">
            {{ error }}
          </p>

          <button type="submit" :disabled="submitting" class="btn btn-green w-full">
            <Send class="h-5 w-5" aria-hidden="true" />
            {{ submitting ? 'Submitting...' : 'Submit application' }}
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<style scoped>
.ask {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.ask dt {
  color: var(--color-slate-400);
}

.ask dd {
  font-size: 1.75rem;
}

form label {
  display: block;
  margin-bottom: 0.35rem;
  font-weight: 800;
}

.message {
  display: flex;
  min-height: 30rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
</style>

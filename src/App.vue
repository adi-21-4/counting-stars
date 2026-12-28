<script setup>
import { onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import GameIcon from './components/GameIcon.vue'
import { useClan } from './composables/useClan'

const links = [
  { to: '/', label: 'Home' },
  { to: '/members', label: 'Members' },
  { to: '/wars', label: 'Wars' },
  { to: '/stats', label: 'Stats' }
]

const route = useRoute()
const mobileMenuOpen = ref(false)
const { clan, fetchClan } = useClan()

watch(() => route.fullPath, () => { mobileMenuOpen.value = false })

onMounted(() => {
  if (!clan.value) fetchClan()
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a href="#content" class="btn btn-gold sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50">
      Skip to content
    </a>

    <header class="sticky top-0 z-40 border-b-2 border-[#0c1530] bg-slate-950" @keydown.esc="mobileMenuOpen = false">
      <div class="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <RouterLink to="/" class="flex items-center gap-3 rounded-lg">
          <img
            v-if="clan?.badgeUrls?.small"
            :src="clan.badgeUrls.small"
            alt=""
            class="h-12 w-12 object-contain"
          />
          <GameIcon v-else name="shield" class="h-12 w-12" />
          <span>
            <span class="block font-display text-xl leading-tight sm:text-2xl">Counting Stars</span>
            <span class="block text-sm leading-tight text-slate-400">#29QCLVURL</span>
          </span>
        </RouterLink>

        <nav class="hidden items-center gap-1 lg:flex" aria-label="Main">
          <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link">
            {{ link.label }}
          </RouterLink>
          <RouterLink to="/admin" class="nav-link">Admin Dashboard</RouterLink>
          <RouterLink to="/join" class="btn btn-gold btn-small ml-3">Join Us</RouterLink>
        </nav>

        <button
          type="button"
          class="btn btn-night btn-small w-12 !px-0 lg:hidden"
          :aria-label="mobileMenuOpen ? 'Close menu' : 'Open menu'"
          :aria-expanded="mobileMenuOpen"
          aria-controls="mobile-menu"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="h-6 w-6" aria-hidden="true" />
          <Menu v-else class="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      <Transition name="menu">
        <nav
          v-if="mobileMenuOpen"
          id="mobile-menu"
          class="absolute inset-x-0 top-full border-b-2 border-[#0c1530] bg-slate-950 pb-5 pt-2 lg:hidden"
          aria-label="Main"
        >
          <div class="wrap grid gap-1">
            <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link text-lg">
              {{ link.label }}
            </RouterLink>
            <RouterLink to="/admin" class="nav-link text-lg">Admin Dashboard</RouterLink>
            <RouterLink to="/join" class="btn btn-gold mt-3">Join Us</RouterLink>
          </div>
        </nav>
      </Transition>
    </header>

    <main id="content" class="flex-1">
      <RouterView />
    </main>

    <footer class="mt-20 border-t-2 border-[#0c1530] bg-[#101a35] py-10 text-slate-400">
      <div class="wrap flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p class="font-display text-xl text-white">Counting Stars</p>
          <p class="mt-1">Official Clan Headquarters, #29QCLVURL</p>
          <p v-if="clan?.chatLanguage?.name" class="mt-1">Chat language: {{ clan.chatLanguage.name }}</p>
        </div>
        <p class="max-w-[52ch] text-sm leading-relaxed">
          This material is unofficial and is not endorsed by Supercell. For more information see Supercell's
          <a
            href="https://www.supercell.com/fan-content-policy"
            target="_blank"
            rel="noopener"
            class="text-white underline underline-offset-4"
          >Fan Content Policy</a>.
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.nav-link {
  display: flex;
  align-items: center;
  min-height: 2.75rem;
  padding: 0.5rem 0.9rem;
  border-radius: 0.75rem;
  color: var(--color-slate-300);
  font-weight: 700;
  transition: background-color 140ms ease, color 140ms ease;
}

.nav-link:hover {
  color: #fff;
  background: rgb(255 255 255 / 0.07);
}

.nav-link.router-link-exact-active {
  color: #fff;
  background: var(--color-slate-800);
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 180ms ease, transform 220ms var(--ease-out);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>

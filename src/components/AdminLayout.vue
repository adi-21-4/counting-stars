<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'

defineProps({
  title: { type: String, required: true },
  text: { type: String, default: '' },
  loading: { type: Boolean, default: false }
})

const router = useRouter()
const tabs = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/applications', label: 'Applications' },
  { to: '/admin/announcements', label: 'Announcements' },
  { to: '/admin/settings', label: 'Clan settings' },
  { to: '/admin/requests', label: 'Admin requests' }
]

// On phones the tabs scroll sideways, so bring the current one into view.
const nav = ref(null)
onMounted(() => {
  const current = nav.value.querySelector('[aria-current="page"]')
  if (current) nav.value.scrollLeft = current.offsetLeft - (nav.value.clientWidth - current.offsetWidth) / 2
})

const logout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_user')
  router.push('/admin/login')
}
</script>

<template>
  <div>
    <header class="border-b-2 border-[#0c1530] bg-gradient-to-b from-[#1b3066] to-[#35539b]">
      <div class="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-5 pt-8 pb-6">
        <div>
          <h1 class="lettering text-4xl leading-none sm:text-5xl">{{ title }}</h1>
          <p v-if="text" class="mt-3 text-lg text-white">{{ text }}</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <slot name="actions" />
          <button type="button" class="btn btn-night btn-small" @click="logout">
            <LogOut class="h-4 w-4" /> Log out
          </button>
        </div>
      </div>
      <nav ref="nav" aria-label="Admin" class="wrap relative flex gap-1 overflow-x-auto">
        <RouterLink v-for="tab in tabs" :key="tab.to" :to="tab.to" class="tab">{{ tab.label }}</RouterLink>
      </nav>
    </header>

    <div class="wrap py-10 sm:py-12">
      <div v-if="loading" role="status">
        <span class="sr-only">Loading</span>
        <div v-for="n in 3" :key="n" class="wait mb-4 h-28 !rounded-2xl"></div>
      </div>
      <slot v-else />
    </div>
  </div>
</template>

<style scoped>
nav {
  scrollbar-width: none;
}

.tab {
  flex: none;
  padding: 0.7rem 1.1rem 0.8rem;
  border-radius: 0.85rem 0.85rem 0 0;
  font-weight: 800;
  color: #fff;
}

.tab:focus-visible {
  outline-offset: -3px;
}

.tab.router-link-exact-active {
  background: var(--color-slate-950);
  color: var(--color-yellow-300);
}

@media (hover: hover) {
  .tab:not(.router-link-exact-active):hover {
    background: rgb(20 32 63 / 0.45);
  }
}
</style>

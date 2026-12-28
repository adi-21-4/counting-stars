import { ref } from 'vue'
import { getClan } from '../services/api'

// Shared, so the header badge and the pages use one request.
const clan = ref(null)
const loading = ref(true)
const error = ref(false)
let pending = null

const load = async () => {
  loading.value = true
  error.value = false

  const result = await getClan()
  const response = result.data

  if (result.code !== 0 || !response?.success) {
    error.value = true
  } else {
    clan.value = response.data
  }

  loading.value = false
}

export const useClan = () => {
  const fetchClan = () => {
    pending ??= load().finally(() => { pending = null })
    return pending
  }

  return { clan, loading, error, fetchClan }
}

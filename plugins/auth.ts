export default defineNuxtPlugin((nuxtApp) => {
  const auth = useAuthStore()

  // Initialize auth state from localStorage
  if (process.client) {
    auth.initAuth()
  }
})
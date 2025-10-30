<template>
  <div>
    <nav v-if="showNav" class="bg-gray-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <NuxtLink :to="homeLink" class="text-white font-bold text-xl">MakaZi</NuxtLink>
            </div>
          </div>
          <div class="flex items-center">
            <template v-if="!auth.isAuthenticated">
              <NuxtLink
                to="/login"
                class="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Login
              </NuxtLink>
              <NuxtLink
                to="/register"
                class="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium ml-4"
              >
                Register
              </NuxtLink>
            </template>
            <template v-else>
              <span class="text-gray-300 mr-4">{{ auth.user?.name }}</span>
              <button
                @click="handleLogout"
                class="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </template>
          </div>
        </div>
      </div>
    </nav>

    <main>
      <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <NuxtPage />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth'

// Initialize auth state when app starts
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

// Compute whether to show navigation
const showNav = computed(() => {
  return !['login', 'register'].includes(route.name as string)
})

// Compute home link based on user role
const homeLink = computed(() => {
  if (!auth.isAuthenticated) return '/'
  if (auth.isAdmin) return '/admin/dashboard'
  if (auth.isProfessional) return '/professional/profile'
  return '/requests'
})

// Handle logout
const handleLogout = async () => {
  await auth.logout()
  router.push('/login')
}

// Initial auth check and redirect
onMounted(async () => {
  await auth.initAuth()
  
  // Redirect if needed
  if (!auth.isAuthenticated && route.path !== '/login' && route.path !== '/register') {
    router.push('/login')
  }
})
</script>

<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.2s;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>

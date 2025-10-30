<template>
  <div>
    <!-- Loading state while redirect happens -->
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth'

// Redirect based on authentication status
const auth = useAuthStore()
const router = useRouter()

// Immediate redirect
if (process.client) {
  if (!auth.isAuthenticated) {
    router.replace('/login')
  } else {
    if (auth.isAdmin) {
      router.replace('/admin/dashboard')
    } else if (auth.isProfessional) {
      router.replace('/professional/profile')
    } else {
      router.replace('/requests')
    }
  }
}
</script>
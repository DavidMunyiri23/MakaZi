import { useAuthStore } from '~/stores/auth'
import { defineNuxtRouteMiddleware, navigateTo } from '#app'
import type { RouteLocationNormalized } from 'vue-router'

export default defineNuxtRouteMiddleware((to: RouteLocationNormalized, from: RouteLocationNormalized) => {
  const auth = useAuthStore()
  
  // Skip middleware if going to login or register
  if (to.path === '/login' || to.path === '/register') {
    // If already logged in, redirect based on role
    if (auth.isAuthenticated) {
      if (auth.isAdmin) {
        return navigateTo('/admin/dashboard')
      } else if (auth.isProfessional) {
        return navigateTo('/professional/profile')
      } else {
        return navigateTo('/requests')
      }
    }
    return
  }

  // Check if user is authenticated
  if (!auth.isAuthenticated) {
    return navigateTo('/login')
  }

  // If at root, redirect based on role
  if (to.path === '/') {
    if (auth.isAdmin) {
      return navigateTo('/admin/dashboard')
    } else if (auth.isProfessional) {
      return navigateTo('/professional/profile')
    } else {
      return navigateTo('/requests')
    }
  }

  // Check professional routes
  if (to.path.startsWith('/professional') && !auth.isProfessional) {
    return navigateTo('/')
  }

  // Check admin routes
  if (to.path.startsWith('/admin') && !auth.isAdmin) {
    return navigateTo('/')
  }
})
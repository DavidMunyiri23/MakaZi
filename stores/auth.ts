import { defineStore } from 'pinia'

interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'professional' | 'admin'
  phoneNumber?: string
  rating?: number
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isAuthenticated: false
  }),

  actions: {
    async login(email: string, password: string) {
      try {
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/auth/login`, {
          method: 'POST',
          body: { email, password }
        })

        if (data.token) {
          this.token = data.token
          this.user = data.data.user
          this.isAuthenticated = true

          // Store in localStorage
          localStorage.setItem('token', data.token)
          localStorage.setItem('user', JSON.stringify(data.data.user))
        }

        return { success: true }
      } catch (error: any) {
        return {
          success: false,
          message: error.message || 'Login failed'
        }
      }
    },

    async register(userData: {
      name: string
      email: string
      password: string
      phoneNumber: string
      role: 'user' | 'professional'
    }) {
      try {
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/auth/register`, {
          method: 'POST',
          body: userData
        })

        if (data.token) {
          this.token = data.token
          this.user = data.data.user
          this.isAuthenticated = true

          // Store in localStorage
          localStorage.setItem('token', data.token)
          localStorage.setItem('user', JSON.stringify(data.data.user))
        }

        return { success: true }
      } catch (error: any) {
        return {
          success: false,
          message: error.message || 'Registration failed'
        }
      }
    },

    logout() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },

    initAuth() {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')

      if (token && user) {
        this.token = token
        this.user = JSON.parse(user)
        this.isAuthenticated = true
      }
    }
  },

  getters: {
    isProfessional: (state) => state.user?.role === 'professional',
    isAdmin: (state) => state.user?.role === 'admin',
    isUser: (state) => state.user?.role === 'user'
  }
})
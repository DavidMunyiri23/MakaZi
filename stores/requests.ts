import { defineStore } from 'pinia'

interface ServiceRequest {
  _id: string
  user: {
    name: string
    email: string
    phoneNumber: string
  }
  professional: {
    name: string
    email: string
    phoneNumber: string
  }
  professionalProfile: {
    description: string
    profession: {
      name: string
    }
  }
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled'
  description: string
  scheduledDate: string
  estimatedDuration: {
    value: number
    unit: string
  }
  estimatedCost: number
  rating?: {
    score: number
    review: string
    createdAt: string
  }
}

interface RequestsState {
  userRequests: ServiceRequest[]
  professionalRequests: ServiceRequest[]
  loading: boolean
  error: string | null
}

export const useRequestStore = defineStore('requests', {
  state: (): RequestsState => ({
    userRequests: [],
    professionalRequests: [],
    loading: false,
    error: null
  }),

  actions: {
    async fetchUserRequests() {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/requests/user`)
        this.userRequests = data.requests
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch requests'
      } finally {
        this.loading = false
      }
    },

    async fetchProfessionalRequests() {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/requests/professional`)
        this.professionalRequests = data.requests
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch requests'
      } finally {
        this.loading = false
      }
    },

    async updateRequestStatus(requestId: string, status: string) {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        await $fetch(`${config.public.apiBase}/requests/${requestId}/status`, {
          method: 'PATCH',
          body: { status }
        })
        
        // Refresh the requests
        const auth = useAuthStore()
        if (auth.isProfessional) {
          await this.fetchProfessionalRequests()
        } else {
          await this.fetchUserRequests()
        }
        
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to update request status'
        throw error
      } finally {
        this.loading = false
      }
    },

    async addRating(requestId: string, rating: { score: number; review: string }) {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        await $fetch(`${config.public.apiBase}/requests/${requestId}/rating`, {
          method: 'POST',
          body: rating
        })
        await this.fetchUserRequests()
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to add rating'
        throw error
      } finally {
        this.loading = false
      }
    }
  }
})
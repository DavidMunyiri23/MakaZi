import { defineStore } from 'pinia'

interface Professional {
  _id: string
  user: {
    name: string
    email: string
    phoneNumber: string
    rating: number
  }
  description: string
  profession: {
    _id: string
    name: string
  }
  subProfessions: Array<{
    _id: string
    name: string
  }>
  location: {
    coordinates: [number, number]
  }
  serviceCharges: {
    amount: number
    unit: string
  }
  rating: {
    average: number
    count: number
  }
}

interface SearchFilters {
  profession?: string
  maxDistance?: number
  maxRate?: number
  sortBy?: 'rating' | 'distance' | 'price'
}

interface SearchState {
  professionals: Professional[]
  filters: SearchFilters
  loading: boolean
  error: string | null
  userLocation: [number, number] | null
}

export const useSearchStore = defineStore('search', {
  state: (): SearchState => ({
    professionals: [],
    filters: {},
    loading: false,
    error: null,
    userLocation: null
  }),

  actions: {
    async searchProfessionals() {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        
        if (!this.userLocation) {
          throw new Error('User location is required')
        }

        const queryParams = new URLSearchParams({
          longitude: String(this.userLocation[0]),
          latitude: String(this.userLocation[1])
        })

        if (this.filters.profession) {
          queryParams.append('profession', this.filters.profession)
        }
        if (this.filters.maxDistance) {
          queryParams.append('maxDistance', String(this.filters.maxDistance * 1000)) // Convert km to meters
        }

        const { data } = await $fetch(
          `${config.public.apiBase}/professionals/nearby?${queryParams.toString()}`
        )

        this.professionals = data.professionals
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to search professionals'
        this.professionals = []
      } finally {
        this.loading = false
      }
    },

    setUserLocation(coordinates: [number, number]) {
      this.userLocation = coordinates
    },

    setFilters(filters: SearchFilters) {
      this.filters = { ...this.filters, ...filters }
    },

    async getCurrentLocation(): Promise<[number, number]> {
      return new Promise((resolve, reject) => {
        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const coordinates: [number, number] = [
                position.coords.longitude,
                position.coords.latitude
              ]
              this.setUserLocation(coordinates)
              resolve(coordinates)
            },
            (error) => {
              reject(new Error(error.message))
            }
          )
        } else {
          reject(new Error('Geolocation is not supported by your browser'))
        }
      })
    }
  },

  getters: {
    sortedProfessionals(): Professional[] {
      let sorted = [...this.professionals]

      switch (this.filters.sortBy) {
        case 'rating':
          sorted.sort((a, b) => (b.rating.average || 0) - (a.rating.average || 0))
          break
        case 'price':
          sorted.sort((a, b) => a.serviceCharges.amount - b.serviceCharges.amount)
          break
        // Distance sorting is handled by the backend
      }

      return sorted
    }
  }
})
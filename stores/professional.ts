import { defineStore } from 'pinia'

interface Profession {
  _id: string
  name: string
  description: string
}

interface SubProfession {
  _id: string
  name: string
  description: string
  profession: string
}

interface ProfessionalProfile {
  _id: string
  user: string
  profilePicture: string
  description: string
  profession: Profession
  subProfessions: SubProfession[]
  location: {
    type: string
    coordinates: [number, number]
  }
  serviceCharges: {
    amount: number
    unit: 'hour' | 'day' | 'project'
  }
  rating: {
    average: number
    count: number
  }
}

interface ProfessionalState {
  profile: ProfessionalProfile | null
  professions: Profession[]
  subProfessions: SubProfession[]
  loading: boolean
  error: string | null
}

export const useProfessionalStore = defineStore('professional', {
  state: (): ProfessionalState => ({
    profile: null,
    professions: [],
    subProfessions: [],
    loading: false,
    error: null
  }),

  actions: {
    async fetchProfile() {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/professionals/profile/${this.userId}`)
        this.profile = data.profile
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch profile'
      } finally {
        this.loading = false
      }
    },

    async updateProfile(profileData: Partial<ProfessionalProfile>) {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/professionals/profile`, {
          method: 'PATCH',
          body: profileData
        })
        this.profile = data.profile
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to update profile'
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchProfessions() {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/professions`)
        this.professions = data.professions
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch professions'
      } finally {
        this.loading = false
      }
    },

    async fetchSubProfessions(professionId: string) {
      try {
        this.loading = true
        const config = useRuntimeConfig()
        const { data } = await $fetch(`${config.public.apiBase}/professions/${professionId}/sub-professions`)
        this.subProfessions = data.subProfessions
        this.error = null
      } catch (error: any) {
        this.error = error.message || 'Failed to fetch sub-professions'
      } finally {
        this.loading = false
      }
    }
  },

  getters: {
    userId(): string {
      const auth = useAuthStore()
      return auth.user?._id || ''
    }
  }
})
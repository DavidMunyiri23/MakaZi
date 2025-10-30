<template>
  <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
    <div v-if="loading" class="text-center py-12">
      <div class="spinner"></div>
      <p class="mt-2 text-gray-600">Loading professional details...</p>
    </div>

    <div v-else-if="error" class="bg-red-50 p-4 rounded-md">
      <p class="text-red-700">{{ error }}</p>
    </div>

    <template v-else>
      <!-- Professional Profile -->
      <div class="bg-white shadow overflow-hidden sm:rounded-lg">
        <div class="px-4 py-5 sm:px-6">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="text-lg leading-6 font-medium text-gray-900">
                {{ professional?.user.name }}
              </h3>
              <p class="mt-1 max-w-2xl text-sm text-gray-500">
                {{ professional?.profession.name }}
              </p>
            </div>
            <div class="text-right">
              <div class="flex items-center">
                <StarIcon class="h-5 w-5 text-yellow-400" />
                <span class="ml-1 text-sm text-gray-600">
                  {{ professional?.rating.average.toFixed(1) }}
                  ({{ professional?.rating.count }} reviews)
                </span>
              </div>
              <p class="mt-1 text-sm font-medium text-gray-900">
                {{ professional?.serviceCharges.amount }}
                per {{ professional?.serviceCharges.unit }}
              </p>
            </div>
          </div>
        </div>
        <div class="border-t border-gray-200 px-4 py-5 sm:px-6">
          <dl class="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <dt class="text-sm font-medium text-gray-500">About</dt>
              <dd class="mt-1 text-sm text-gray-900">
                {{ professional?.description }}
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500">Specializations</dt>
              <dd class="mt-1 text-sm text-gray-900">
                <ul class="list-disc pl-5">
                  <li
                    v-for="subProf in professional?.subProfessions"
                    :key="subProf._id"
                  >
                    {{ subProf.name }}
                  </li>
                </ul>
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500">Contact Information</dt>
              <dd class="mt-1 text-sm text-gray-900">
                <p>Email: {{ professional?.user.email }}</p>
                <p>Phone: {{ professional?.user.phoneNumber }}</p>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Request Service Form -->
      <div v-if="auth.isUser" class="mt-6 bg-white shadow sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          <h3 class="text-lg leading-6 font-medium text-gray-900">
            Request Service
          </h3>
          <div class="mt-5">
            <form @submit.prevent="submitRequest" class="space-y-6">
              <div>
                <label
                  for="description"
                  class="block text-sm font-medium text-gray-700"
                >
                  Description of Service Needed
                </label>
                <div class="mt-1">
                  <textarea
                    id="description"
                    v-model="requestForm.description"
                    rows="4"
                    required
                    class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    for="scheduledDate"
                    class="block text-sm font-medium text-gray-700"
                  >
                    Preferred Date
                  </label>
                  <div class="mt-1">
                    <input
                      id="scheduledDate"
                      v-model="requestForm.scheduledDate"
                      type="date"
                      required
                      :min="minDate"
                      class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label
                    for="estimatedDuration"
                    class="block text-sm font-medium text-gray-700"
                  >
                    Estimated Duration
                  </label>
                  <div class="mt-1 grid grid-cols-2 gap-2">
                    <input
                      id="estimatedDuration"
                      v-model.number="requestForm.estimatedDuration.value"
                      type="number"
                      min="1"
                      required
                      class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                    <select
                      v-model="requestForm.estimatedDuration.unit"
                      required
                      class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value="hour">Hours</option>
                      <option value="day">Days</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  :disabled="submitting"
                  class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  {{ submitting ? 'Submitting...' : 'Submit Request' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { StarIcon } from '@heroicons/vue/solid'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const config = useRuntimeConfig()

const professional = ref(null)
const loading = ref(true)
const error = ref(null)
const submitting = ref(false)

const requestForm = ref({
  description: '',
  scheduledDate: '',
  estimatedDuration: {
    value: 1,
    unit: 'hour'
  },
  location: {
    type: 'Point',
    coordinates: [0, 0]
  }
})

const minDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

onMounted(async () => {
  try {
    const { data } = await $fetch(
      `${config.public.apiBase}/professionals/profile/${route.params.id}`
    )
    professional.value = data.profile
    
    // Get user's current location
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          requestForm.value.location.coordinates = [
            position.coords.longitude,
            position.coords.latitude
          ]
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  } catch (e) {
    error.value = 'Failed to load professional details'
  } finally {
    loading.value = false
  }
})

const submitRequest = async () => {
  if (!professional.value) return

  submitting.value = true
  try {
    const estimatedCost = 
      professional.value.serviceCharges.amount * requestForm.value.estimatedDuration.value

    const requestData = {
      professionalId: professional.value.user._id,
      professionalProfileId: professional.value._id,
      ...requestForm.value,
      estimatedCost
    }

    await $fetch(`${config.public.apiBase}/requests`, {
      method: 'POST',
      body: requestData
    })

    alert('Request submitted successfully')
    router.push('/requests')
  } catch (e: any) {
    alert(e.message || 'Failed to submit request')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.spinner {
  @apply w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
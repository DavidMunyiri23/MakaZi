<template>
  <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
    <div class="px-4 py-6 sm:px-0">
      <h1 class="text-3xl font-bold text-gray-900">Professional Profile</h1>

      <form @submit.prevent="handleSubmit" class="mt-6 space-y-6">
        <div v-if="professional.error" class="bg-red-50 p-4 rounded-md">
          <p class="text-red-700">{{ professional.error }}</p>
        </div>

        <!-- Description -->
        <div>
          <label for="description" class="block text-sm font-medium text-gray-700">
            Description of Your Services
          </label>
          <div class="mt-1">
            <textarea
              id="description"
              v-model="formData.description"
              rows="4"
              required
              class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            />
          </div>
        </div>

        <!-- Profession -->
        <div>
          <label for="profession" class="block text-sm font-medium text-gray-700">
            Main Profession
          </label>
          <div class="mt-1">
            <select
              id="profession"
              v-model="formData.profession"
              required
              @change="handleProfessionChange"
              class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            >
              <option value="">Select a profession</option>
              <option
                v-for="prof in professional.professions"
                :key="prof._id"
                :value="prof._id"
              >
                {{ prof.name }}
              </option>
            </select>
          </div>
        </div>

        <!-- Sub-Professions -->
        <div v-if="professional.subProfessions.length">
          <label class="block text-sm font-medium text-gray-700">
            Sub-Professions (Select all that apply)
          </label>
          <div class="mt-2 space-y-2">
            <div
              v-for="subProf in professional.subProfessions"
              :key="subProf._id"
              class="flex items-start"
            >
              <div class="flex items-center h-5">
                <input
                  :id="subProf._id"
                  v-model="formData.subProfessions"
                  :value="subProf._id"
                  type="checkbox"
                  class="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
              </div>
              <div class="ml-3 text-sm">
                <label :for="subProf._id" class="font-medium text-gray-700">
                  {{ subProf.name }}
                </label>
                <p class="text-gray-500">{{ subProf.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Service Charges -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="amount" class="block text-sm font-medium text-gray-700">
              Service Rate
            </label>
            <div class="mt-1">
              <input
                id="amount"
                v-model.number="formData.serviceCharges.amount"
                type="number"
                min="0"
                required
                class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              />
            </div>
          </div>
          <div>
            <label for="unit" class="block text-sm font-medium text-gray-700">
              Rate Unit
            </label>
            <div class="mt-1">
              <select
                id="unit"
                v-model="formData.serviceCharges.unit"
                required
                class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              >
                <option value="hour">Per Hour</option>
                <option value="day">Per Day</option>
                <option value="project">Per Project</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Location -->
        <div>
          <label class="block text-sm font-medium text-gray-700">
            Your Location
          </label>
          <p class="text-sm text-gray-500 mt-1">
            Click the button below to update your location to your current position
          </p>
          <button
            type="button"
            @click="getCurrentLocation"
            class="mt-2 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Update Location
          </button>
          <div v-if="formData.location.coordinates[0]" class="mt-2 text-sm text-gray-600">
            Location set to: {{ formData.location.coordinates[1] }}, {{ formData.location.coordinates[0] }}
          </div>
        </div>

        <!-- Submit Button -->
        <div>
          <button
            type="submit"
            :disabled="professional.loading"
            class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {{ professional.loading ? 'Saving...' : 'Save Profile' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const professional = useProfessionalStore()
const router = useRouter()

const formData = ref({
  description: '',
  profession: '',
  subProfessions: [] as string[],
  location: {
    type: 'Point' as const,
    coordinates: [0, 0] as [number, number]
  },
  serviceCharges: {
    amount: 0,
    unit: 'hour' as 'hour' | 'day' | 'project'
  }
})

// Load professions when component mounts
onMounted(async () => {
  await professional.fetchProfessions()
  await professional.fetchProfile()
  
  if (professional.profile) {
    formData.value = {
      description: professional.profile.description,
      profession: professional.profile.profession._id,
      subProfessions: professional.profile.subProfessions.map(sp => sp._id),
      location: professional.profile.location,
      serviceCharges: professional.profile.serviceCharges
    }
    
    // Load sub-professions for the current profession
    await professional.fetchSubProfessions(professional.profile.profession._id)
  }
})

const handleProfessionChange = async () => {
  if (formData.value.profession) {
    formData.value.subProfessions = [] // Reset sub-professions when profession changes
    await professional.fetchSubProfessions(formData.value.profession)
  }
}

const getCurrentLocation = () => {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        formData.value.location.coordinates = [
          position.coords.longitude,
          position.coords.latitude
        ]
      },
      (error) => {
        alert('Error getting location: ' + error.message)
      }
    )
  } else {
    alert('Geolocation is not supported by your browser')
  }
}

const handleSubmit = async () => {
  try {
    await professional.updateProfile(formData.value)
    alert('Profile updated successfully')
  } catch (error: any) {
    alert(error.message || 'Failed to update profile')
  }
}
</script>
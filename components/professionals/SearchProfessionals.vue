<template>
  <div class="bg-white shadow overflow-hidden sm:rounded-lg">
    <div class="px-4 py-5 sm:px-6 flex justify-between items-center">
      <h3 class="text-lg leading-6 font-medium text-gray-900">
        Search Professionals
      </h3>
      <button
        @click="getCurrentLocation"
        class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Update Location
      </button>
    </div>
    <div class="border-t border-gray-200 px-4 py-5 sm:px-6">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <!-- Profession Filter -->
        <div>
          <label for="profession" class="block text-sm font-medium text-gray-700">
            Profession
          </label>
          <select
            id="profession"
            v-model="filters.profession"
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="">All Professions</option>
            <option
              v-for="profession in professional.professions"
              :key="profession._id"
              :value="profession._id"
            >
              {{ profession.name }}
            </option>
          </select>
        </div>

        <!-- Distance Filter -->
        <div>
          <label for="distance" class="block text-sm font-medium text-gray-700">
            Max Distance (km)
          </label>
          <input
            id="distance"
            v-model.number="filters.maxDistance"
            type="number"
            min="1"
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          />
        </div>

        <!-- Sort By -->
        <div>
          <label for="sortBy" class="block text-sm font-medium text-gray-700">
            Sort By
          </label>
          <select
            id="sortBy"
            v-model="filters.sortBy"
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="distance">Distance</option>
            <option value="rating">Rating</option>
            <option value="price">Price</option>
          </select>
        </div>
      </div>

      <div class="mt-4 flex justify-end">
        <button
          @click="search"
          :disabled="search.loading"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          {{ search.loading ? 'Searching...' : 'Search' }}
        </button>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="search.error" class="px-4 py-3 bg-red-50">
      <p class="text-sm text-red-700">{{ search.error }}</p>
    </div>

    <!-- Results -->
    <div v-if="search.professionals.length" class="divide-y divide-gray-200">
      <div
        v-for="prof in search.sortedProfessionals"
        :key="prof._id"
        class="px-4 py-4 sm:px-6 hover:bg-gray-50 cursor-pointer"
        @click="$emit('select', prof)"
      >
        <div class="flex justify-between">
          <div>
            <h4 class="text-lg font-medium text-indigo-600">{{ prof.user.name }}</h4>
            <p class="text-sm text-gray-600">{{ prof.profession.name }}</p>
          </div>
          <div class="text-right">
            <p class="text-sm font-medium text-gray-900">
              {{ prof.serviceCharges.amount }} per {{ prof.serviceCharges.unit }}
            </p>
            <div class="flex items-center justify-end mt-1">
              <StarIcon class="h-5 w-5 text-yellow-400" />
              <span class="ml-1 text-sm text-gray-600">
                {{ prof.rating.average.toFixed(1) }} ({{ prof.rating.count }} reviews)
              </span>
            </div>
          </div>
        </div>
        <p class="mt-2 text-sm text-gray-500">{{ prof.description }}</p>
      </div>
    </div>
    
    <!-- No Results -->
    <div
      v-else-if="!search.loading && !search.error"
      class="px-4 py-12 text-center text-gray-500"
    >
      No professionals found matching your criteria
    </div>
  </div>
</template>

<script setup lang="ts">
import { StarIcon } from '@heroicons/vue/solid'

const search = useSearchStore()
const professional = useProfessionalStore()

const filters = ref({
  profession: '',
  maxDistance: 10,
  sortBy: 'distance' as const
})

const emit = defineEmits<{
  (e: 'select', professional: any): void
}>()

onMounted(async () => {
  await professional.fetchProfessions()
  try {
    await search.getCurrentLocation()
    await performSearch()
  } catch (error: any) {
    alert(error.message)
  }
})

watch(filters, () => {
  search.setFilters(filters.value)
  performSearch()
}, { deep: true })

const getCurrentLocation = async () => {
  try {
    await search.getCurrentLocation()
    await performSearch()
  } catch (error: any) {
    alert(error.message)
  }
}

const performSearch = async () => {
  if (search.userLocation) {
    await search.searchProfessionals()
  }
}
</script>
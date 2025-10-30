<template>
  <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
    <div class="px-4 py-6 sm:px-0">
      <h1 class="text-3xl font-bold text-gray-900">
        {{ auth.isProfessional ? 'Service Requests' : 'My Requests' }}
      </h1>

      <div v-if="requests.loading" class="text-center py-12">
        <div class="spinner"></div>
        <p class="mt-2 text-gray-600">Loading requests...</p>
      </div>

      <div v-else-if="requests.error" class="mt-4 bg-red-50 p-4 rounded-md">
        <p class="text-red-700">{{ requests.error }}</p>
      </div>

      <div v-else class="mt-6">
        <div class="bg-white shadow overflow-hidden sm:rounded-md">
          <ul class="divide-y divide-gray-200">
            <li v-for="request in displayedRequests" :key="request._id">
              <div class="px-4 py-4 sm:px-6">
                <div class="flex items-center justify-between">
                  <div class="flex-1">
                    <p class="text-sm font-medium text-indigo-600 truncate">
                      {{ auth.isProfessional ? request.user.name : request.professional.name }}
                    </p>
                    <p class="mt-2 flex items-center text-sm text-gray-500">
                      <CalendarIcon class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                      {{ new Date(request.scheduledDate).toLocaleDateString() }}
                    </p>
                  </div>
                  <div class="ml-6 flex-shrink-0">
                    <span
                      :class="[
                        statusClasses[request.status],
                        'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
                      ]"
                    >
                      {{ request.status }}
                    </span>
                  </div>
                </div>
                <div class="mt-2">
                  <p class="text-sm text-gray-500">{{ request.description }}</p>
                  <p class="mt-1 text-sm text-gray-500">
                    Duration: {{ request.estimatedDuration.value }}
                    {{ request.estimatedDuration.unit }}(s)
                  </p>
                  <p class="text-sm text-gray-500">
                    Estimated Cost: ${{ request.estimatedCost }}
                  </p>
                </div>

                <!-- Actions -->
                <div class="mt-4 flex justify-end space-x-4">
                  <template v-if="auth.isProfessional">
                    <button
                      v-if="request.status === 'pending'"
                      @click="updateStatus(request._id, 'accepted')"
                      class="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                      Accept
                    </button>
                    <button
                      v-if="request.status === 'pending'"
                      @click="updateStatus(request._id, 'rejected')"
                      class="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                    >
                      Reject
                    </button>
                    <button
                      v-if="request.status === 'accepted'"
                      @click="updateStatus(request._id, 'completed')"
                      class="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      Mark Completed
                    </button>
                  </template>
                  <template v-else>
                    <button
                      v-if="request.status === 'pending'"
                      @click="updateStatus(request._id, 'cancelled')"
                      class="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                    >
                      Cancel
                    </button>
                    <button
                      v-if="request.status === 'completed' && !request.rating"
                      @click="showRatingModal(request)"
                      class="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700"
                    >
                      Rate Service
                    </button>
                  </template>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Rating Modal -->
    <div
      v-if="showRating"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 class="text-lg font-medium text-gray-900">Rate Service</h3>
        <form @submit.prevent="submitRating" class="mt-4">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">
                Rating
              </label>
              <div class="mt-1 flex items-center">
                <StarIcon
                  v-for="i in 5"
                  :key="i"
                  @click="ratingForm.score = i"
                  :class="[
                    i <= ratingForm.score ? 'text-yellow-400' : 'text-gray-300',
                    'h-6 w-6 cursor-pointer'
                  ]"
                />
              </div>
            </div>
            <div>
              <label
                for="review"
                class="block text-sm font-medium text-gray-700"
              >
                Review
              </label>
              <textarea
                id="review"
                v-model="ratingForm.review"
                rows="3"
                required
                class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
          <div class="mt-5 sm:mt-6 flex justify-end space-x-3">
            <button
              type="button"
              @click="showRating = false"
              class="inline-flex justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="!ratingForm.score"
              class="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CalendarIcon, StarIcon } from '@heroicons/vue/solid'

const auth = useAuthStore()
const requests = useRequestStore()

const showRating = ref(false)
const selectedRequest = ref(null)
const ratingForm = ref({
  score: 0,
  review: ''
})

const statusClasses = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  if (auth.isProfessional) {
    requests.fetchProfessionalRequests()
  } else {
    requests.fetchUserRequests()
  }
})

const displayedRequests = computed(() => {
  return auth.isProfessional
    ? requests.professionalRequests
    : requests.userRequests
})

const updateStatus = async (requestId: string, status: string) => {
  try {
    await requests.updateRequestStatus(requestId, status)
  } catch (error: any) {
    alert(error.message || 'Failed to update status')
  }
}

const showRatingModal = (request: any) => {
  selectedRequest.value = request
  showRating.value = true
}

const submitRating = async () => {
  if (!selectedRequest.value || !ratingForm.value.score) return

  try {
    await requests.addRating(selectedRequest.value._id, {
      score: ratingForm.value.score,
      review: ratingForm.value.review
    })
    showRating.value = false
    ratingForm.value = { score: 0, review: '' }
  } catch (error: any) {
    alert(error.message || 'Failed to submit rating')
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
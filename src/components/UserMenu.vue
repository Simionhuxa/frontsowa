<script setup>
import { ref } from 'vue'
import { onMounted, onUnmounted } from 'vue'

const props = defineProps({
  user: { type: Object, required: true },
})

const emit = defineEmits(['logout', 'open-history', 'account-deactivated'])

const menuOpen = ref(false)
const showConfirm = ref(false)
const isDeleting = ref(false)
const deleteError = ref('')

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function handleLogout() {
  menuOpen.value = false
  emit('logout')
}

function handleHistory() {
  menuOpen.value = false
  emit('open-history')
}

function openDeleteConfirm() {
  menuOpen.value = false
  deleteError.value = ''
  showConfirm.value = true
}

function cancelDelete() {
  showConfirm.value = false
  deleteError.value = ''
}

async function confirmDelete() {
  isDeleting.value = true
  deleteError.value = ''
  try {
    const token = localStorage.getItem('access_token')
    const resp = await fetch('/api/auth/me', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!resp.ok) {
      const data = await resp.json().catch(() => ({}))
      deleteError.value = data.detail || 'Something went wrong.'
      return
    }
    // Clear tokens and notify parent
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    showConfirm.value = false
    emit('account-deactivated')
  } catch {
    deleteError.value = 'Network error. Please try again.'
  } finally {
    isDeleting.value = false
  }
}

function handleClickOutside(e) {
  if (!e.target.closest('.user-menu')) menuOpen.value = false
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
  <div class="user-menu relative">
    <!-- Trigger button -->
    <button
      @click.stop="toggleMenu"
      class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 transition-all duration-200"
    >
      <div
        class="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-white text-xs font-bold"
      >
        {{ user.login.charAt(0).toUpperCase() }}
      </div>
      <span class="text-sm font-medium text-white max-w-[120px] truncate">{{ user.login }}</span>
      <svg
        class="w-3.5 h-3.5 text-white/70 transition-transform duration-200"
        :class="{ 'rotate-180': menuOpen }"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <!-- Dropdown -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100 translate-y-0"
      leave-to-class="opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="menuOpen"
        class="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50"
      >
        <!-- User info -->
        <div class="px-4 py-3 border-b border-gray-100">
          <p class="text-xs text-gray-400">Signed in as</p>
          <p class="text-sm font-medium text-gray-700 truncate">{{ user.login }}</p>
        </div>

        <!-- History -->
        <button
          @click="handleHistory"
          class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
        >
          <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          History
        </button>

        <div class="border-t border-gray-100"></div>

        <!-- Delete account -->
        <button
          @click="openDeleteConfirm"
          class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-orange-600 hover:bg-orange-50 transition-colors text-left"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
            />
          </svg>
          Deactivate account
        </button>

        <!-- Sign out -->
        <button
          @click="handleLogout"
          class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          Sign Out
        </button>
      </div>
    </Transition>

    <!-- Confirmation modal -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showConfirm"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
        @click.self="cancelDelete"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
        >
          <div
            v-if="showConfirm"
            class="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            <!-- Header -->
            <div class="px-6 pt-6 pb-4">
              <div
                class="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-4"
              >
                <svg
                  class="w-6 h-6 text-orange-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 class="text-center text-lg font-bold text-gray-800">Deactivate account?</h3>
              <p class="text-center text-sm text-gray-500 mt-2 leading-relaxed">
                Your account will be deactivated and you'll be signed out immediately. You won't be
                able to sign in again.
              </p>
            </div>

            <!-- Error -->
            <p v-if="deleteError" class="px-6 text-xs text-red-500 font-medium text-center">
              {{ deleteError }}
            </p>

            <!-- Actions -->
            <div class="px-6 py-5 flex gap-3">
              <button
                @click="cancelDelete"
                :disabled="isDeleting"
                class="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                @click="confirmDelete"
                :disabled="isDeleting"
                class="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span v-if="!isDeleting">Yes, deactivate</span>
                <span v-else class="flex items-center justify-center gap-2">
                  <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle
                      class="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      stroke-width="4"
                    ></circle>
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    ></path>
                  </svg>
                  Deactivating...
                </span>
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

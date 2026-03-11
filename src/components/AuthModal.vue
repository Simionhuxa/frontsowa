<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  mode: {
    type: String, // 'signin' | 'signup'
    default: 'signin',
  },
  visible: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'success'])

const currentMode = ref(props.mode)
const login = ref('')
const password = ref('')
const error = ref('')
const info = ref('')
const isLoading = ref(false)

watch(
  () => props.mode,
  (val) => {
    currentMode.value = val
  },
)
watch(
  () => props.visible,
  (val) => {
    if (val) {
      login.value = ''
      password.value = ''
      error.value = ''
      info.value = ''
    }
  },
)

function switchMode(mode) {
  currentMode.value = mode
  error.value = ''
  info.value = ''
}

async function handleSubmit() {
  if (!login.value || !password.value) {
    error.value = 'Please fill in all fields.'
    return
  }

  isLoading.value = true
  error.value = ''
  info.value = ''

  try {
    const endpoint = currentMode.value === 'signup' ? '/api/auth/register' : '/api/auth/login'
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: login.value, password: password.value }),
    })

    const data = await response.json()

    if (!response.ok) {
      error.value = data.detail || 'Something went wrong.'
      return
    }

    if (currentMode.value === 'signup') {
      currentMode.value = 'signin'
      password.value = ''
      info.value = 'Registration successful. Please sign in.'
      return
    } else {
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
    }

    emit('success', { login: login.value })
  } catch (e) {
    error.value = 'Network error. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="visible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
      @click.self="$emit('close')"
    >
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
      >
        <div v-if="visible" class="w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden">
          <!-- Tab switcher -->
          <div class="flex border-b border-gray-100">
            <button
              @click="switchMode('signin')"
              class="flex-1 py-4 text-sm font-semibold transition-colors"
              :class="
                currentMode === 'signin'
                  ? 'text-gray-800 border-b-2 border-gray-800'
                  : 'text-gray-400 hover:text-gray-600'
              "
            >
              Sign In
            </button>
            <button
              @click="switchMode('signup')"
              class="flex-1 py-4 text-sm font-semibold transition-colors"
              :class="
                currentMode === 'signup'
                  ? 'text-gray-800 border-b-2 border-gray-800'
                  : 'text-gray-400 hover:text-gray-600'
              "
            >
              Sign Up
            </button>
          </div>

          <!-- Form -->
          <div class="px-6 py-6 space-y-4">
            <!-- Google OAuth -->
            <a
              href="/api/auth/oauth/google"
              class="w-full flex items-center justify-center gap-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </a>

            <!-- Divider -->
            <div class="relative flex items-center gap-3">
              <div class="flex-1 h-px bg-gray-200"></div>
              <span class="text-xs text-gray-400">or</span>
              <div class="flex-1 h-px bg-gray-200"></div>
            </div>

            <!-- Login field -->
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1.5">Login</label>
              <input
                v-model="login"
                type="text"
                placeholder="your@email.com"
                autocomplete="username"
                @keyup.enter="handleSubmit"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white transition"
              />
            </div>

            <!-- Password field -->
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1.5">Password</label>
              <input
                v-model="password"
                type="password"
                placeholder="••••••••"
                autocomplete="current-password"
                @keyup.enter="handleSubmit"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white transition"
              />
            </div>

            <!-- Error -->
            <p v-if="error" class="text-xs text-red-500 font-medium">{{ error }}</p>
            <p v-if="info" class="text-xs text-green-600 font-medium">{{ info }}</p>

            <!-- Submit -->
            <button
              @click="handleSubmit"
              :disabled="isLoading"
              class="w-full py-2.5 bg-gray-800 hover:bg-gray-700 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="!isLoading">{{
                currentMode === 'signup' ? 'Create Account' : 'Sign In'
              }}</span>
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
                {{ currentMode === 'signup' ? 'Creating...' : 'Signing in...' }}
              </span>
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

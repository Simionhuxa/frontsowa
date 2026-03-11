<script setup>
import { ref } from 'vue'

const emit = defineEmits(['sign-in', 'sign-up', 'auth-success'])

const login = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const info = ref('')
const isLoading = ref(false)
const authTab = ref('signin')
const emailAsciiRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const passwordAllowedRegex = /^[A-Za-z0-9]+$/

async function parseApiResponse(response, fallbackMessage) {
  const contentType = response.headers.get('content-type') || ''
  let payload = null

  if (contentType.includes('application/json')) {
    payload = await response.json()
  } else {
    const text = await response.text()
    payload = text ? { detail: text } : null
  }

  if (!response.ok) {
    let detail = ''
    if (payload && typeof payload.detail === 'string') {
      detail = payload.detail
    } else if (payload && Array.isArray(payload.detail)) {
      detail = payload.detail
        .map((item) => {
          if (item && typeof item.msg === 'string') return item.msg
          return ''
        })
        .filter(Boolean)
        .join(' ')
    } else if (payload && typeof payload.error === 'string') {
      detail = payload.error
    }

    const finalDetail = detail || fallbackMessage
    throw new Error(finalDetail)
  }

  return payload
}

function validateCredentials(loginValue, passwordValue) {
  if (!emailAsciiRegex.test(loginValue)) {
    return 'Email must be valid and use only English letters.'
  }
  if (passwordValue.length < 8) {
    return 'Password must be at least 8 characters.'
  }
  if (!passwordAllowedRegex.test(passwordValue)) {
    return 'Password can contain only English letters and digits.'
  }
  if (!/[A-Z]/.test(passwordValue)) {
    return 'Password must contain at least one uppercase letter.'
  }
  if (!/[0-9]/.test(passwordValue)) {
    return 'Password must contain at least one digit.'
  }
  return ''
}

async function handleLogin() {
  const loginValue = login.value.trim()
  if (!loginValue || !password.value) {
    error.value = 'Please fill in email and password.'
    return
  }
  const validationError = validateCredentials(loginValue, password.value)
  if (validationError) {
    error.value = validationError
    return
  }

  error.value = ''
  info.value = ''
  isLoading.value = true

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: loginValue, password: password.value }),
    })
    const data = await parseApiResponse(response, 'Invalid credentials.')

    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    emit('auth-success', { login: loginValue })
  } catch (e) {
    error.value = e?.message || 'Request failed. Please try again.'
  } finally {
    isLoading.value = false
  }
}

async function handleRegister() {
  const loginValue = login.value.trim()
  if (!loginValue || !password.value) {
    error.value = 'Please fill in email and password.'
    return
  }
  const validationError = validateCredentials(loginValue, password.value)
  if (validationError) {
    error.value = validationError
    return
  }

  error.value = ''
  info.value = ''
  isLoading.value = true

  try {
    const registerResponse = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: loginValue, password: password.value }),
    })
    await parseApiResponse(registerResponse, 'Registration failed.')
    password.value = ''
    authTab.value = 'signin'
    info.value = 'Registration successful. Please login with your email and password.'
  } catch (e) {
    error.value = e?.message || 'Request failed. Please try again.'
  } finally {
    isLoading.value = false
  }
}

function handleAuthSubmit() {
  if (authTab.value === 'signup') return handleRegister()
  return handleLogin()
}

function showForgotPasswordInfo() {
  error.value = ''
  info.value = 'Password recovery is not available yet.'
}

function openSignUp() {
  authTab.value = 'signup'
  error.value = ''
  info.value = ''
}

function openSignIn() {
  authTab.value = 'signin'
  error.value = ''
  info.value = ''
}
</script>

<template>
  <div
    class="min-h-screen w-full bg-gradient-to-br from-slate-100 via-slate-100 to-cyan-50 px-4 py-8 sm:py-14"
  >
    <div class="mx-auto flex min-h-[80vh] w-full max-w-5xl items-center justify-center">
      <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div class="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            class="rounded-lg px-3 py-2 text-sm font-semibold transition"
            :class="
              authTab === 'signin'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-transparent text-slate-600 hover:text-slate-900'
            "
            @click="openSignIn"
          >
            Login
          </button>
          <button
            type="button"
            class="rounded-lg px-3 py-2 text-sm font-semibold transition"
            :class="
              authTab === 'signup'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-transparent text-slate-600 hover:text-slate-900'
            "
            @click="openSignUp"
          >
            Register
          </button>
        </div>

        <div class="mb-7">
          <p class="text-3xl font-extrabold leading-tight text-slate-900">
            {{ authTab === 'signup' ? 'Create account' : 'Welcome back' }}
          </p>
          <p class="text-3xl font-extrabold leading-tight text-slate-900">
            {{ authTab === 'signup' ? 'Register in Sowa' : 'Login to Sowa' }}
          </p>
        </div>

        <form class="space-y-4" @submit.prevent="handleAuthSubmit">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input
              v-model="login"
              type="text"
              autocomplete="username"
              placeholder="Enter your email"
              class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-200"
            />
            <p class="mt-1 text-xs text-slate-500">Use English-only email (example: user123@gmail.com).</p>
          </div>

          <div>
            <div class="mb-1.5 flex items-center justify-between">
              <label class="block text-sm font-medium text-slate-700">Password</label>
              <button
                v-if="authTab === 'signin'"
                type="button"
                class="text-sm font-medium text-cyan-700 underline underline-offset-2"
                @click="showForgotPasswordInfo"
              >
                Forgot password?
              </button>
            </div>
            <div class="relative">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Enter your password"
                class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-11 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-200"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500"
                @click="showPassword = !showPassword"
                aria-label="Toggle password visibility"
              >
                <svg
                  v-if="showPassword"
                  class="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13.875 18.825A10.05 10.05 0 0 1 12 19c-5 0-9.27-3.11-11-7.5a11.06 11.06 0 0 1 4.95-5.95m3.41-1.13A10.53 10.53 0 0 1 12 4c5 0 9.27 3.11 11 7.5a10.94 10.94 0 0 1-4.58 5.62M15 12a3 3 0 1 1-4.2-2.74M3 3l18 18"
                  />
                </svg>
                <svg
                  v-else
                  class="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM2.46 12C3.73 7.94 7.53 5 12 5c4.47 0 8.27 2.94 9.54 7-1.27 4.06-5.07 7-9.54 7-4.47 0-8.27-2.94-9.54-7Z"
                  />
                </svg>
              </button>
            </div>
            <p class="mt-1 text-xs text-slate-500">
              Min 8 chars, only English letters/digits, at least 1 uppercase and 1 digit.
            </p>
          </div>

          <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>
          <p v-if="info" class="text-sm font-medium text-cyan-700">{{ info }}</p>

          <button
            type="submit"
            :disabled="isLoading"
            class="w-full rounded-xl bg-cyan-700 py-3.5 text-sm font-bold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{
              isLoading
                ? authTab === 'signup'
                  ? 'Creating account...'
                  : 'Logging in...'
                : authTab === 'signup'
                  ? 'Register'
                  : 'Login'
            }}
          </button>
        </form>

        <p class="mt-5 text-sm text-slate-700" v-if="authTab === 'signin'">
          Don't have an account? 
          <button
            type="button"
            class="font-semibold text-cyan-700 underline underline-offset-2"
            @click="openSignUp"
          >
            Sign up
          </button>
        </p>

        <p class="mt-5 text-sm text-slate-700" v-else>
          Already have an account?
          <button
            type="button"
            class="font-semibold text-cyan-700 underline underline-offset-2"
            @click="openSignIn"
          >
            Login
          </button>
        </p>

        <p class="mt-2 text-sm text-slate-700" v-if="authTab === 'signin'">
          <button
            type="button"
            class="font-semibold text-cyan-700 underline underline-offset-2"
            @click="showForgotPasswordInfo"
          >
            Resend
          </button>
          confirmation email
        </p>
      </div>
    </div>
  </div>
</template>

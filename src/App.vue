<script setup>
import { onMounted, ref } from 'vue'
import HumanizerWorkspace from './components/app/HumanizerWorkspace.vue'
import LoginPage from './components/app/LoginPage.vue'
import WorkspaceHeader from './components/app/WorkspaceHeader.vue'
import WorkspaceSidebar from './components/app/WorkspaceSidebar.vue'
import { humanizeText } from './services/api'
import { deleteHistoryItem, fetchHistory, saveHistory } from './services/history'

const currentUser = ref(null)

const authLoading = ref(false)
const authError = ref('')
const authInfo = ref('')

const documents = ref([])
const activeDocumentId = ref('')

const tone = ref('generate')
const strength = ref(60)
const readability = ref('bachelor')

const inputText = ref('')
const resultText = ref('')
const latestMetric = ref(null)

const status = ref('idle') // idle | loading | success | error
const errorMessage = ref('')

function formatScore(value) {
  const n = Number(value)
  return Number.isFinite(n) ? `${n.toFixed(1)}%` : 'N/A'
}

function buildDocTitle(text) {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (!clean) return 'Untitled session'
  return clean.length > 42 ? `${clean.slice(0, 42)}...` : clean
}

function levelFromReadability() {
  return readability.value === 'master' ? 'master' : 'bachelor'
}

function desiredAiScoreFromStrength() {
  return 15
}

function maxPassesFromStrength() {
  const normalized = Math.round(strength.value / 10)
  return Math.max(4, Math.min(10, normalized))
}

function createLocalDocument(overrides = {}) {
  const now = new Date().toISOString()
  return {
    id: `local-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    title: 'Untitled session',
    inputText: '',
    resultText: '',
    metric: null,
    updatedAt: now,
    ...overrides,
  }
}

function restoreEditorFromDocument(doc) {
  if (!doc) return
  inputText.value = doc.inputText || ''
  resultText.value = doc.resultText || ''
  latestMetric.value = doc.metric || null
  status.value = doc.resultText ? 'success' : 'idle'
  errorMessage.value = ''
}

function upsertActiveDocument() {
  if (!activeDocumentId.value) return
  const idx = documents.value.findIndex((item) => item.id === activeDocumentId.value)
  if (idx < 0) return

  const updated = {
    ...documents.value[idx],
    title: buildDocTitle(inputText.value),
    inputText: inputText.value,
    resultText: resultText.value,
    metric: latestMetric.value,
    updatedAt: new Date().toISOString(),
  }

  const copy = [...documents.value]
  copy.splice(idx, 1)
  documents.value = [updated, ...copy]
  activeDocumentId.value = updated.id
}

function createNewDocument() {
  const doc = createLocalDocument()
  documents.value = [doc, ...documents.value]
  activeDocumentId.value = doc.id
  restoreEditorFromDocument(doc)
}

function selectDocument(id) {
  const doc = documents.value.find((item) => item.id === id)
  if (!doc) return
  activeDocumentId.value = doc.id
  restoreEditorFromDocument(doc)
}

async function deleteDocument(id) {
  const targetId = String(id)
  const idx = documents.value.findIndex((item) => String(item.id) === targetId)
  if (idx < 0) return

  const isLocal = targetId.startsWith('local-')
  if (!isLocal) {
    try {
      await deleteHistoryItem(targetId)
    } catch {
      status.value = 'error'
      errorMessage.value = 'Failed to delete session. Please try again.'
      return
    }
  }

  const wasActive = activeDocumentId.value === targetId
  documents.value = documents.value.filter((item) => String(item.id) !== targetId)

  if (!documents.value.length) {
    createNewDocument()
    return
  }

  if (wasActive) {
    const fallback = documents.value[0]
    activeDocumentId.value = fallback.id
    restoreEditorFromDocument(fallback)
  }
}

async function copyResult() {
  if (!resultText.value) return
  try {
    await navigator.clipboard.writeText(resultText.value)
  } catch {
    errorMessage.value = 'Clipboard access is blocked in this browser.'
    status.value = 'error'
  }
}

async function runProcessing() {
  if (!inputText.value.trim()) {
    status.value = 'error'
    errorMessage.value = 'Paste text first to start processing.'
    return
  }

  status.value = 'loading'
  errorMessage.value = ''

  try {
    const response = await humanizeText(
      inputText.value,
      levelFromReadability(),
      desiredAiScoreFromStrength(),
      maxPassesFromStrength(),
      90,
    )
    resultText.value = response.humanized_text || ''
    const detectorAvailable =
      response?.detector_available === undefined ? true : Boolean(response.detector_available)

    latestMetric.value = {
      ai_score: formatScore(response.final_ai_score),
      target_score: `${Number(response.target_ai_score || desiredAiScoreFromStrength()).toFixed(0)}%`,
      target_reached: detectorAvailable ? Boolean(response.target_reached) : null,
      original_ai_score: formatScore(response.original_ai_score),
      improvement: formatScore(response.improvement),
      detector_available: detectorAvailable,
      detector_message: response?.detector_message || '',
      method: 'humanized',
    }

    status.value = 'success'
    upsertActiveDocument()

    await saveHistory({
      type: 'humanize',
      inputText: inputText.value,
      outputText: resultText.value || null,
      meta: latestMetric.value || null,
    }).catch(() => {})
  } catch (error) {
    status.value = 'error'
    errorMessage.value = error?.message || 'Processing failed. Please try again.'
  }
}

async function parseResponse(response, fallbackMessage) {
  const contentType = response.headers.get('content-type') || ''
  let payload = null
  if (contentType.includes('application/json')) payload = await response.json()
  else payload = { detail: await response.text() }

  if (!response.ok) {
    let detail = ''
    if (payload && typeof payload.detail === 'string') detail = payload.detail
    else if (payload && Array.isArray(payload.detail)) {
      detail = payload.detail
        .map((item) => (item && typeof item.msg === 'string' ? item.msg : ''))
        .filter(Boolean)
        .join(' ')
    }
    throw new Error(detail || fallbackMessage)
  }
  return payload
}

async function loadHistoryData() {
  try {
    const response = await fetchHistory({ page: 1, pageSize: 40 })
    const items = response?.items || []
    documents.value = items.map((item) => {
      return {
        id: String(item.id),
        title: buildDocTitle(item.input_text || ''),
        inputText: item.input_text || '',
        resultText: item.output_text || '',
        metric: item.meta || null,
        updatedAt: item.created_at || new Date().toISOString(),
      }
    })
    if (documents.value.length) {
      activeDocumentId.value = documents.value[0].id
      restoreEditorFromDocument(documents.value[0])
    } else {
      createNewDocument()
    }
  } catch {
    createNewDocument()
  }
}

async function restoreSession(token) {
  const response = await fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await parseResponse(response, 'Session restore failed.')
  currentUser.value = { login: data.login }
}

async function handleAuthSubmit({ mode: authMode, email, password }) {
  authLoading.value = true
  authError.value = ''
  authInfo.value = ''

  try {
    if (authMode === 'signup') {
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: email, password }),
      })
      await parseResponse(registerResponse, 'Registration failed.')
      authInfo.value = 'Account created. Now sign in using your credentials.'
      return
    }

    const loginResponse = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: email, password }),
    })
    const loginData = await parseResponse(loginResponse, 'Invalid credentials.')

    localStorage.setItem('access_token', loginData.access_token)
    localStorage.setItem('refresh_token', loginData.refresh_token)
    await restoreSession(loginData.access_token)
    await loadHistoryData()
  } catch (error) {
    authError.value = error?.message || 'Auth request failed.'
  } finally {
    authLoading.value = false
  }
}

function logout() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  currentUser.value = null
  documents.value = []
  activeDocumentId.value = ''
  authInfo.value = ''
  authError.value = ''
  status.value = 'idle'
  errorMessage.value = ''
  resultText.value = ''
  inputText.value = ''
}

onMounted(async () => {
  const params = new URLSearchParams(window.location.search)
  const oauthAccess = params.get('access_token')
  const oauthRefresh = params.get('refresh_token')
  if (oauthAccess) {
    localStorage.setItem('access_token', oauthAccess)
    if (oauthRefresh) localStorage.setItem('refresh_token', oauthRefresh)
    window.history.replaceState({}, '', window.location.pathname)
  }

  const token = localStorage.getItem('access_token')
  if (!token) return

  try {
    await restoreSession(token)
    await loadHistoryData()
  } catch {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }
})
</script>

<template>
  <LoginPage
    v-if="!currentUser"
    :loading="authLoading"
    :error="authError"
    :info="authInfo"
    @submit="handleAuthSubmit"
  />

  <div v-else class="app-shell">
    <WorkspaceSidebar
      :documents="documents"
      :active-document-id="activeDocumentId"
      :current-user="currentUser"
      @new-document="createNewDocument"
      @select-document="selectDocument"
      @delete-document="deleteDocument"
      @logout="logout"
    />

    <main class="main-area">
      <WorkspaceHeader @logout="logout" />

      <HumanizerWorkspace
        v-model:input-text="inputText"
        v-model:tone="tone"
        v-model:strength="strength"
        v-model:readability="readability"
        :status="status"
        :error-message="errorMessage"
        :result-text="resultText"
        :latest-metric="latestMetric"
        @run="runProcessing"
        @copy="copyResult"
      />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  background:
    radial-gradient(circle at 2% 2%, rgba(121, 160, 255, 0.16), transparent 26%),
    radial-gradient(circle at 95% 90%, rgba(89, 207, 255, 0.14), transparent 32%),
    #f5f8ff;
}

.main-area {
  padding: 1rem;
  display: grid;
  gap: 0.8rem;
  align-content: start;
}

@media (max-width: 1024px) {
  .app-shell {
    grid-template-columns: 1fr;
  }
}
</style>

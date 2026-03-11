<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { fetchHistory, deleteHistoryItem } from '../services/history'
import AppHeader from './AppHeader.vue'

const emit = defineEmits(['restore', 'go-home'])

// ── State ──────────────────────────────────────────────────────────────────────
const items = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const typeFilter = ref(null)
const isLoading = ref(false)
const expandedId = ref(null)
const deletingId = ref(null)

const totalPages = computed(() => Math.ceil(total.value / pageSize))

const typeConfig = {
  generate: {
    label: 'Generate',
    color: 'bg-indigo-100 text-indigo-700',
    dot: 'bg-indigo-400',
    header: 'bg-indigo-400',
  },
  humanize: {
    label: 'Humanize',
    color: 'bg-green-100 text-green-700',
    dot: 'bg-green-400',
    header: 'bg-green-400',
  },
  check_ai: {
    label: 'Check AI',
    color: 'bg-purple-100 text-purple-700',
    dot: 'bg-purple-400',
    header: 'bg-purple-400',
  },
}

// ── Load ───────────────────────────────────────────────────────────────────────
async function load() {
  isLoading.value = true
  try {
    const data = await fetchHistory({ page: page.value, pageSize, type: typeFilter.value })
    items.value = data.items
    total.value = data.total
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

onMounted(load)
watch([page, typeFilter], load)

function setFilter(f) {
  typeFilter.value = typeFilter.value === f ? null : f
  page.value = 1
}

// ── Delete ─────────────────────────────────────────────────────────────────────
async function remove(id) {
  deletingId.value = id
  try {
    await deleteHistoryItem(id)
    items.value = items.value.filter((i) => i.id !== id)
    total.value--
    if (expandedId.value === id) expandedId.value = null
  } catch (e) {
    console.error(e)
  } finally {
    deletingId.value = null
  }
}

// ── Restore ────────────────────────────────────────────────────────────────────
function restore(item) {
  emit('restore', item)
}

// ── Heatmap rendering (same logic as App.vue) ──────────────────────────────────
const highlightThreshold = 0.3

function getHighlightColor(score) {
  if (score >= 0.7) return 'rgba(167, 139, 250, 0.5)'
  if (score >= 0.5) return 'rgba(167, 139, 250, 0.4)'
  if (score >= 0.3) return 'rgba(167, 139, 250, 0.3)'
  return 'rgba(167, 139, 250, 0.2)'
}

function renderHeatmap(heatmap) {
  if (!heatmap?.length) return '<span class="text-gray-400 italic">No data</span>'
  return heatmap
    .map((item) => {
      const word = item.word || ''
      const score = item.score || 0
      let escaped = word
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
      if (word === '\n') return '<br>'
      if (word === ' ' || word === '\t') return word
      if (score >= highlightThreshold) {
        const color = getHighlightColor(score)
        return `<span style="background-color: ${color}; padding: 0 1px; border-radius: 2px;" title="AI Score: ${(score * 100).toFixed(1)}%">${escaped}</span>`
      }
      return escaped
    })
    .join('')
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function scoreColor(score) {
  const n = typeof score === 'string' ? parseFloat(score) : score
  if (n == null || isNaN(n)) return 'text-gray-400'
  if (n < 25) return 'text-green-600'
  if (n < 50) return 'text-yellow-600'
  if (n < 70) return 'text-orange-500'
  return 'text-red-600'
}

function scoreBgColor(score) {
  const n = typeof score === 'string' ? parseFloat(score) : score
  if (n == null || isNaN(n)) return 'text-gray-400 bg-gray-50'
  if (n < 25) return 'text-green-600 bg-green-50'
  if (n < 50) return 'text-yellow-600 bg-yellow-50'
  if (n < 70) return 'text-orange-500 bg-orange-50'
  return 'text-red-600 bg-red-50'
}

function metaSummary(item) {
  const m = item.meta
  if (!m) return null
  if (item.type === 'generate')
    return {
      label: 'AI score',
      value: `${Number(m.ai_score).toFixed(1)}%`,
      color: scoreColor(m.ai_score),
    }
  if (item.type === 'humanize')
    return {
      label: 'Reduced',
      value: `-${Number(m.improvement).toFixed(1)} pts`,
      color: 'text-green-600',
    }
  if (item.type === 'check_ai')
    return {
      label: 'AI prob',
      value: m.ai_probability,
      color: scoreColor(parseFloat(m.ai_probability)),
    }
  return null
}
</script>

<template>
  <div class="min-h-screen w-full flex flex-col">
    <!-- Header — same style as main app, purple for history -->
    <AppHeader class="w-full bg-purple-400">
      <template #auth>
        <div class="flex items-center gap-4">
          <!-- Type filters -->
          <div class="flex items-center gap-2">
            <button
              v-for="(cfg, key) in typeConfig"
              :key="key"
              @click="setFilter(key)"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              :class="
                typeFilter === key
                  ? 'bg-white text-gray-800'
                  : 'bg-white/20 text-white hover:bg-white/30'
              "
            >
              <span class="w-2 h-2 rounded-full bg-white/70"></span>
              {{ cfg.label }}
            </button>
          </div>

          <div class="w-px h-5 bg-white/30"></div>

          <!-- Back button -->
          <button
            @click="$emit('go-home')"
            class="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-gray-800 text-sm font-semibold hover:bg-white/90 transition-all shadow-sm"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to app
          </button>
        </div>
      </template>
    </AppHeader>

    <!-- Content -->
    <div class="flex-1 bg-gray-50 px-10 py-8">
      <!-- Title row -->
      <div class="flex items-baseline gap-3 mb-6">
        <h1 class="text-2xl font-bold text-gray-800">History</h1>
        <span class="text-sm text-gray-400">{{ total }} record{{ total !== 1 ? 's' : '' }}</span>
      </div>

      <!-- Loading -->
      <div v-if="isLoading" class="flex items-center justify-center py-32">
        <svg class="animate-spin h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24">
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
      </div>

      <!-- Empty -->
      <div
        v-else-if="items.length === 0"
        class="flex flex-col items-center justify-center py-32 gap-4"
      >
        <div class="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-3xl">
          🦉
        </div>
        <p class="text-gray-500 font-medium">No history yet</p>
        <p class="text-gray-400 text-sm">
          Your generations, humanizations and AI checks will appear here
        </p>
        <button
          @click="$emit('go-home')"
          class="mt-2 px-5 py-2 bg-gray-800 text-white text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors"
        >
          Start using Sowa
        </button>
      </div>

      <!-- List -->
      <div v-else class="flex flex-col gap-3">
        <div
          v-for="item in items"
          :key="item.id"
          class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-shadow duration-200 hover:shadow-md"
        >
          <!-- Collapsed row -->
          <div
            class="flex items-center gap-4 px-6 py-4 cursor-pointer select-none"
            @click="expandedId = expandedId === item.id ? null : item.id"
          >
            <!-- Type badge -->
            <span
              class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0"
              :class="typeConfig[item.type]?.color"
            >
              <span class="w-1.5 h-1.5 rounded-full" :class="typeConfig[item.type]?.dot"></span>
              {{ typeConfig[item.type]?.label }}
            </span>

            <!-- Input preview -->
            <p class="flex-1 text-sm text-gray-600 truncate">{{ item.input_text }}</p>

            <!-- Meta summary -->
            <div v-if="metaSummary(item)" class="shrink-0 text-right min-w-[80px]">
              <p class="text-xs text-gray-400">{{ metaSummary(item).label }}</p>
              <p class="text-sm font-bold" :class="metaSummary(item).color">
                {{ metaSummary(item).value }}
              </p>
            </div>

            <!-- Date -->
            <p class="text-xs text-gray-400 shrink-0 w-36 text-right">
              {{ formatDate(item.created_at) }}
            </p>

            <!-- Chevron -->
            <svg
              class="w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200"
              :class="{ 'rotate-180': expandedId === item.id }"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>

          <!-- Expanded detail -->
          <div v-if="expandedId === item.id" class="border-t border-gray-100">
            <!-- Generate / Humanize: two column input + output -->
            <div
              v-if="item.type === 'generate' || item.type === 'humanize'"
              class="px-6 py-5 grid grid-cols-2 gap-6"
            >
              <!-- Input -->
              <div>
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  Input
                </p>
                <div
                  class="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 h-64 overflow-y-auto custom-scrollbar"
                >
                  <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {{ item.input_text }}
                  </p>
                </div>
              </div>

              <!-- Output -->
              <div>
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  Output
                </p>
                <div
                  class="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 h-64 overflow-y-auto custom-scrollbar"
                >
                  <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {{ item.output_text || '—' }}
                  </p>
                </div>
              </div>

              <!-- Score bar spanning both columns -->
              <div v-if="item.meta" class="col-span-2 flex items-center gap-6 px-1">
                <template v-if="item.type === 'generate'">
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-500">Final AI Score:</span>
                    <span
                      class="text-sm font-bold px-2.5 py-0.5 rounded-lg"
                      :class="scoreBgColor(item.meta.ai_score)"
                    >
                      {{ Number(item.meta.ai_score).toFixed(1) }}%
                    </span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-500">Method:</span>
                    <span class="text-xs font-medium text-gray-700">
                      {{
                        item.meta.method === 'direct_generation'
                          ? 'Direct Generation'
                          : 'Generation + Humanization'
                      }}
                    </span>
                  </div>
                </template>
                <template v-if="item.type === 'humanize'">
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-500">Before:</span>
                    <span
                      class="text-sm font-bold px-2.5 py-0.5 rounded-lg"
                      :class="scoreBgColor(item.meta.original_ai_score)"
                    >
                      {{ Number(item.meta.original_ai_score).toFixed(1) }}%
                    </span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-500">After:</span>
                    <span
                      class="text-sm font-bold px-2.5 py-0.5 rounded-lg"
                      :class="scoreBgColor(item.meta.final_ai_score)"
                    >
                      {{ Number(item.meta.final_ai_score).toFixed(1) }}%
                    </span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-gray-500">Improvement:</span>
                    <span class="text-sm font-bold text-green-600"
                      >-{{ Number(item.meta.improvement).toFixed(1) }} pts</span
                    >
                  </div>
                </template>
              </div>
            </div>

            <!-- Check AI: two column input + highlighted output -->
            <div v-else-if="item.type === 'check_ai'" class="px-6 py-5 grid grid-cols-2 gap-6">
              <!-- Input -->
              <div>
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  Input
                </p>
                <div
                  class="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 h-64 overflow-y-auto custom-scrollbar"
                >
                  <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {{ item.input_text }}
                  </p>
                </div>
              </div>

              <!-- Highlighted result -->
              <div>
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                  AI Highlighted Result
                </p>
                <div
                  class="rounded-xl border-2 border-purple-200 overflow-hidden h-64 flex flex-col"
                >
                  <!-- Legend bar -->
                  <div
                    class="px-3 py-2 bg-purple-50 border-b border-purple-100 flex items-center gap-2 shrink-0"
                  >
                    <span class="px-2 py-0.5 rounded text-xs font-semibold text-white bg-purple-500"
                      >Purple</span
                    >
                    <span class="text-xs text-gray-600">= AI-generated text</span>
                    <span
                      v-if="item.meta?.ai_probability"
                      class="ml-auto text-sm font-bold"
                      :class="scoreColor(parseFloat(item.meta.ai_probability))"
                    >
                      {{ item.meta.ai_probability }}
                    </span>
                  </div>
                  <!-- Heatmap text -->
                  <div class="flex-1 px-4 py-3 overflow-y-auto custom-scrollbar bg-white">
                    <div
                      class="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap"
                      v-html="renderHeatmap(item.meta?.heatmap)"
                      style="word-wrap: break-word; overflow-wrap: break-word"
                    ></div>
                  </div>
                </div>
              </div>

              <!-- Score bar -->
              <div v-if="item.meta" class="col-span-2 flex items-center gap-6 px-1">
                <div class="flex items-center gap-2">
                  <span class="text-xs text-gray-500">AI Probability:</span>
                  <span
                    class="text-sm font-bold px-2.5 py-0.5 rounded-lg"
                    :class="scoreBgColor(parseFloat(item.meta.ai_probability))"
                  >
                    {{ item.meta.ai_probability }}
                  </span>
                </div>
                <div v-if="item.meta.verdict" class="flex items-center gap-2">
                  <span class="text-xs text-gray-500">Verdict:</span>
                  <span class="text-xs font-medium text-gray-700">{{ item.meta.verdict }}</span>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="px-6 pb-5 flex justify-end gap-2">
              <button
                @click="remove(item.id)"
                :disabled="deletingId === item.id"
                class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Delete
              </button>
              <button
                @click="restore(item)"
                class="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Restore to editor
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="flex items-center justify-center gap-2 mt-8">
        <button
          @click="page--"
          :disabled="page === 1"
          class="px-3 py-1.5 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          ← Prev
        </button>
        <span class="text-sm text-gray-500">Page {{ page }} of {{ totalPages }}</span>
        <button
          @click="page++"
          :disabled="page === totalPages"
          class="px-3 py-1.5 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #aaa;
}
</style>

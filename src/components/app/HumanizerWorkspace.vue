<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  inputText: {
    type: String,
    default: '',
  },
  resultText: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    default: 'idle', // idle | loading | success | error
  },
  errorMessage: {
    type: String,
    default: '',
  },
  tone: {
    type: String,
    default: 'generate',
  },
  strength: {
    type: Number,
    default: 60,
  },
  readability: {
    type: String,
    default: 'bachelor',
  },
  latestMetric: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'update:inputText',
  'update:tone',
  'update:strength',
  'update:readability',
  'run',
  'copy',
])

const editorRef = ref(null)

const wordCount = computed(() => {
  const words = props.inputText.trim().split(/\s+/).filter(Boolean)
  return words.length
})

const ideaCards = [
  {
    id: 'essay',
    title: 'Academic paragraph',
    desc: 'Polish a formal essay fragment',
    text: 'Artificial intelligence is rapidly changing higher education. Students now use AI tools not only to gather information but also to structure ideas. The challenge is to keep the final text original, coherent, and naturally written.',
    tone: 'humanize',
    readability: 'master',
    strength: 65,
  },
  {
    id: 'blog',
    title: 'Blog intro',
    desc: 'Make marketing text sound human',
    text: 'If your content sounds robotic, people stop reading. The best writing feels natural, direct, and useful. This is why teams now combine AI speed with human-style editing before publishing.',
    tone: 'generate',
    readability: 'bachelor',
    strength: 60,
  },
  {
    id: 'email',
    title: 'Business email',
    desc: 'Rewrite a client message clearly',
    text: 'Thank you for your message. We reviewed your request and prepared a practical implementation plan. Please let us know which timeline works best for your team, and we will finalize the next steps.',
    tone: 'check-ai',
    readability: 'bachelor',
    strength: 55,
  },
]

function useIdea(card) {
  emit('update:inputText', card.text)
  emit('update:tone', card.tone)
  emit('update:readability', card.readability)
  emit('update:strength', card.strength)
  nextTick(autoResizeEditor)
}

function autoResizeEditor() {
  const el = editorRef.value
  if (!el) return
  el.style.height = 'auto'
  const minHeight = 235
  el.style.height = `${Math.max(minHeight, el.scrollHeight)}px`
}

function handleInput(event) {
  emit('update:inputText', event.target.value)
  autoResizeEditor()
}

watch(
  () => props.inputText,
  () => nextTick(autoResizeEditor),
)

onMounted(() => {
  nextTick(autoResizeEditor)
})
</script>

<template>
  <section class="workspace">
    <div class="editor-grid">
      <article class="panel">
        <header class="panel-head">
          <div>
            <p class="panel-eyebrow">Input editor</p>
            <h2 class="panel-title">Original text</h2>
          </div>
          <span class="counter">{{ wordCount }} words</span>
        </header>

        <div class="hero-box">
          <textarea
            ref="editorRef"
            :value="inputText"
            class="editor-area hero-area"
            placeholder="Write or paste text here, then run humanization."
            @input="handleInput"
          ></textarea>
        </div>

        <div class="idea-box">
          <p class="idea-title">Need an idea? Try one of these:</p>
          <div class="idea-grid">
            <button
              v-for="card in ideaCards"
              :key="card.id"
              type="button"
              class="idea-card"
              @click="useIdea(card)"
            >
              <strong>{{ card.title }}</strong>
              <span>{{ card.desc }}</span>
            </button>
          </div>
        </div>

        <div class="control-row">
          <label class="field">
            <span>Action</span>
            <select :value="tone" @change="$emit('update:tone', $event.target.value)">
              <option value="generate">Generate</option>
              <option value="humanize">Humanize</option>
              <option value="check-ai">Check AI</option>
            </select>
          </label>
          <label class="field">
            <span>Level</span>
            <select :value="readability" @change="$emit('update:readability', $event.target.value)">
              <option value="bachelor">Licencjat</option>
              <option value="master">Magister</option>
            </select>
          </label>
          <label class="range-field">
            <span>Humanization strength</span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              :value="strength"
              @input="$emit('update:strength', Number($event.target.value))"
            />
            <strong>{{ strength }}%</strong>
          </label>
        </div>

        <div class="cta-row">
          <button type="button" class="primary-btn" @click="$emit('run')">Humanize Text</button>
        </div>
      </article>

      <article class="panel result-panel">
        <header class="panel-head">
          <div>
            <p class="panel-eyebrow">Result</p>
            <h2 class="panel-title">Humanized output</h2>
          </div>
          <div class="result-actions">
            <button type="button" class="tool-btn" @click="$emit('copy')" :disabled="!resultText">Copy</button>
          </div>
        </header>

        <div v-if="status === 'loading'" class="state loading">
          <div class="loader"></div>
          <p>Running AI humanization...</p>
        </div>

        <div v-else-if="status === 'error'" class="state error">
          <p>{{ errorMessage || 'Processing failed. Please try again.' }}</p>
        </div>

        <div v-else-if="!inputText && !resultText" class="state empty">
          <p class="empty-title">Paste text on the left and click "Humanize Text"</p>
        </div>

        <pre v-else class="result-text">{{ resultText || 'Your result will appear here after processing.' }}</pre>

        <footer class="result-footer">
          <div v-if="latestMetric" class="metric-row">
            <template v-if="latestMetric.detector_available !== false">
              <span>AI:</span>
              <strong>{{ latestMetric.ai_score }}</strong>
              <span class="metric-divider">/ target {{ latestMetric.target_score || '15%' }}</span>
              <span v-if="latestMetric.target_reached === true" class="metric-ok">reached</span>
              <span v-else-if="latestMetric.target_reached === false" class="metric-warn">not reached</span>
            </template>
            <template v-else>
              <span>AI:</span>
              <strong>N/A</strong>
              <span class="metric-offline">detector offline</span>
            </template>
          </div>
          <div class="status-chip" :class="status">{{ status }}</div>
        </footer>
        <p v-if="latestMetric?.detector_message" class="detector-note">{{ latestMetric.detector_message }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.workspace {
  display: grid;
}

.editor-grid {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: 1.05fr 1fr;
}

.panel {
  border: 1px solid var(--line-subtle);
  border-radius: 1.05rem;
  background: linear-gradient(180deg, #ffffff, #fafcff);
  padding: 0.9rem;
  display: grid;
  gap: 0.78rem;
  min-height: 420px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}

.panel-eyebrow {
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--text-soft);
  font-weight: 700;
}

.panel-title {
  font-size: 0.96rem;
  font-weight: 750;
  color: var(--text-main);
}

.counter {
  border: 1px solid var(--line-subtle);
  border-radius: 999px;
  padding: 0.22rem 0.55rem;
  font-size: 0.66rem;
  color: var(--text-muted);
}

.editor-area {
  width: 100%;
  min-height: 280px;
  border: 1px solid rgba(154, 177, 224, 0.62);
  border-radius: 0.9rem;
  resize: none;
  overflow: hidden;
  padding: 0.8rem;
  font-size: 0.9rem;
  line-height: 1.55;
  color: var(--text-main);
  background: #ffffff;
  outline: none;
}

.editor-area:focus {
  border-color: #4f79ec;
  box-shadow: 0 0 0 2px rgba(79, 121, 236, 0.16);
}

.hero-box {
  border-radius: 0.96rem;
  border: 1px solid rgba(83, 126, 238, 0.32);
  background: linear-gradient(160deg, #f7faff 0%, #eef4ff 100%);
  padding: 0.62rem;
  display: grid;
  gap: 0.52rem;
}

.hero-area {
  min-height: 235px;
  border-color: rgba(117, 149, 223, 0.42);
  background: rgba(255, 255, 255, 0.92);
}

.idea-box {
  border: 1px solid var(--line-subtle);
  border-radius: 0.88rem;
  background: #fcfdff;
  padding: 0.62rem;
  display: grid;
  gap: 0.52rem;
}

.idea-title {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 650;
}

.idea-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.46rem;
}

.idea-card {
  border: 1px solid var(--line-subtle);
  background: #f7faff;
  border-radius: 0.72rem;
  padding: 0.52rem;
  text-align: left;
  cursor: pointer;
  display: grid;
  gap: 0.2rem;
  transition: all 0.2s ease;
}

.idea-card strong {
  font-size: 0.73rem;
  color: #243e7f;
  font-weight: 760;
}

.idea-card span {
  font-size: 0.64rem;
  color: var(--text-muted);
}

.idea-card:hover {
  border-color: rgba(83, 126, 238, 0.52);
  background: #ffffff;
}

.control-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr;
  gap: 0.56rem;
}

.field,
.range-field {
  display: grid;
  gap: 0.28rem;
}

.field span,
.range-field span {
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-soft);
  font-weight: 700;
}

.field select {
  height: 2rem;
  border: 1px solid var(--line-subtle);
  border-radius: 0.7rem;
  padding: 0 0.5rem;
  background: #fff;
  font-size: 0.74rem;
  color: var(--text-main);
}

.range-field input {
  width: 100%;
  accent-color: #446ff0;
}

.range-field strong {
  font-size: 0.76rem;
  color: #2a4eaf;
}

.cta-row {
  display: flex;
}

.primary-btn,
.tool-btn {
  border: 0;
  border-radius: 0.75rem;
  cursor: pointer;
  height: 2.25rem;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0 0.82rem;
}

.primary-btn {
  background: linear-gradient(145deg, #3058dc, #4c86ff);
  color: #fff;
  flex: 1;
}

.result-panel {
  position: relative;
}

.result-actions {
  display: flex;
  gap: 0.4rem;
}

.tool-btn {
  height: 1.9rem;
  border: 1px solid var(--line-subtle);
  background: #fff;
  color: var(--text-main);
  font-size: 0.68rem;
}

.tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.state {
  border: 1px dashed var(--line-subtle);
  border-radius: 0.85rem;
  min-height: 280px;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 1.2rem;
}

.state.loading p {
  font-size: 0.88rem;
  color: var(--text-main);
  margin-top: 0.7rem;
}

.loader {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 3px solid #d0dcff;
  border-top-color: #3f6ff0;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.state.error {
  color: #7f1d1d;
  background: #fef2f2;
  border-color: #fecaca;
}

.empty-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-main);
}

.result-text {
  white-space: pre-wrap;
  margin: 0;
  line-height: 1.52;
  color: #202843;
  font-family: 'Iosevka Aile', 'Fira Code', 'Consolas', monospace;
  font-size: 0.8rem;
  overflow: visible;
}

.result-footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.35rem;
}

.metric-row {
  font-size: 0.7rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.metric-row strong {
  color: #2f4d9a;
}

.metric-divider {
  color: var(--text-soft);
}

.metric-ok {
  color: #0f766e;
  font-weight: 700;
}

.metric-warn {
  color: #b45309;
  font-weight: 700;
}

.metric-offline {
  color: #6b7280;
  font-weight: 700;
}

.detector-note {
  font-size: 0.68rem;
  color: #6b7280;
}

.status-chip {
  border-radius: 999px;
  padding: 0.2rem 0.52rem;
  font-size: 0.65rem;
  text-transform: capitalize;
  border: 1px solid var(--line-subtle);
  color: var(--text-muted);
}

.status-chip.loading {
  color: #274baf;
  border-color: rgba(73, 109, 205, 0.38);
  background: rgba(73, 109, 205, 0.1);
}

.status-chip.success {
  color: #086252;
  border-color: rgba(45, 178, 152, 0.38);
  background: rgba(45, 178, 152, 0.12);
}

.status-chip.error {
  color: #8a1c1c;
  border-color: rgba(206, 73, 73, 0.38);
  background: rgba(206, 73, 73, 0.12);
}

@media (max-width: 1100px) {
  .editor-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1400px) {
  .idea-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .control-row {
    grid-template-columns: 1fr;
  }

  .idea-grid {
    grid-template-columns: 1fr;
  }
}
</style>

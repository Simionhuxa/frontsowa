<script setup>
import { computed } from 'vue'

const props = defineProps({
  documents: {
    type: Array,
    default: () => [],
  },
  activeDocumentId: {
    type: String,
    default: '',
  },
  currentUser: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['new-document', 'select-document', 'delete-document', 'logout'])

const recentDocuments = computed(() => props.documents.slice(0, 12))

function formatTime(value) {
  if (!value) return 'now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'now'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function avatarInitial(login) {
  if (!login) return 'U'
  return login.trim().slice(0, 1).toUpperCase()
}
</script>

<template>
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">S</div>
      <div class="brand-copy">
        <p class="brand-title">Sowa Humanizer</p>
        <p class="brand-subtitle">AI Writing Workspace</p>
      </div>
    </div>

    <button type="button" class="new-btn" @click="$emit('new-document')">
      + New Humanization
    </button>

    <section class="side-section">
      <div class="section-head">
        <p class="section-title">Recent sessions</p>
        <span class="section-meta">{{ recentDocuments.length }}</span>
      </div>
      <ul class="doc-list">
        <li v-for="doc in recentDocuments" :key="doc.id">
          <div class="doc-item" :class="{ active: activeDocumentId === doc.id }">
            <button
              type="button"
              class="doc-main"
              @click="$emit('select-document', doc.id)"
            >
              <span class="doc-title">{{ doc.title }}</span>
              <span class="doc-meta">{{ formatTime(doc.updatedAt) }}</span>
            </button>
            <button
              type="button"
              class="doc-delete"
              aria-label="Delete session"
              title="Delete session"
              @click.stop="$emit('delete-document', doc.id)"
            >
              x
            </button>
          </div>
        </li>
      </ul>
    </section>

    <div class="sidebar-bottom">
      <div class="user-row">
        <span class="user-avatar">{{ avatarInitial(currentUser?.login) }}</span>
        <span class="user-copy">
          <span class="user-name">{{ currentUser?.login || 'User' }}</span>
        </span>
      </div>
      <button type="button" class="logout-btn" @click="$emit('logout')">Log out</button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: min(100%, 320px);
  padding: 1.15rem 0.95rem 1rem;
  background: var(--surface);
  border-right: 1px solid var(--line-subtle);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-height: 100vh;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.72rem;
  padding: 0.3rem 0.35rem;
}

.brand-mark {
  width: 2rem;
  height: 2rem;
  border-radius: 0.78rem;
  display: grid;
  place-items: center;
  font-size: 0.92rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(145deg, #3157d8, #5f89ff);
  box-shadow: 0 10px 22px rgba(48, 78, 182, 0.3);
}

.brand-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-main);
}

.brand-subtitle {
  font-size: 0.67rem;
  color: var(--text-muted);
}

.new-btn {
  height: 2.5rem;
  border: 0;
  border-radius: 0.9rem;
  color: white;
  font-weight: 700;
  font-size: 0.8rem;
  background: linear-gradient(145deg, #355ce2, #4f86ff);
  box-shadow: 0 10px 24px rgba(44, 82, 196, 0.22);
  cursor: pointer;
}

.side-section {
  display: grid;
  gap: 0.42rem;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0.2rem;
}

.section-title {
  font-size: 0.72rem;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--text-soft);
  font-weight: 700;
}

.section-meta {
  font-size: 0.67rem;
  color: var(--text-muted);
}

.doc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}

.doc-item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 0.3rem;
  border: 1px solid transparent;
  border-radius: 0.78rem;
  background: #f7f9ff;
  padding: 0.45rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.doc-main {
  flex: 1;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
  border: 1px solid transparent;
  padding: 0.14rem 0.2rem;
  border-radius: 0.5rem;
  display: grid;
  gap: 0.18rem;
}

.doc-item:hover {
  border-color: rgba(103, 132, 208, 0.38);
  background: #ffffff;
}

.doc-item.active {
  border-color: #5f86ff;
  background: linear-gradient(150deg, #f4f8ff, #ffffff);
}

.doc-delete {
  width: 1.5rem;
  height: 1.5rem;
  border: 0;
  border-radius: 0.45rem;
  background: transparent;
  color: #7e88a6;
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
  margin-top: 0.08rem;
}

.doc-delete:hover {
  background: #e7edff;
  color: #2a4482;
}

.doc-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-main);
}

.doc-meta {
  font-size: 0.64rem;
  color: var(--text-muted);
}

.sidebar-bottom {
  margin-top: auto;
  display: grid;
  gap: 0.45rem;
}

.user-row {
  border: 1px solid var(--line-subtle);
  background: #f8faff;
  border-radius: 0.9rem;
  padding: 0.45rem 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-avatar {
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 0.6rem;
  display: grid;
  place-items: center;
  background: #d9e4ff;
  color: #24418b;
  font-size: 0.72rem;
  font-weight: 800;
}

.user-name {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--text-main);
}

.logout-btn {
  border: 1px solid var(--line-subtle);
  background: #fff;
  color: var(--text-main);
  height: 2.15rem;
  border-radius: 0.7rem;
  font-size: 0.73rem;
  font-weight: 700;
  cursor: pointer;
}

@media (max-width: 1024px) {
  .sidebar {
    width: 100%;
    min-height: auto;
    border-right: 0;
    border-bottom: 1px solid var(--line-subtle);
  }
}
</style>

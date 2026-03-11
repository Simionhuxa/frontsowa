<script setup>
defineEmits(['logout'])
</script>

<template>
  <header class="workspace-header">
    <div class="heading">
      <p class="eyebrow">Workspace</p>
      <h1 class="title">Text Humanization Studio</h1>
      <p class="subtitle">Paste your text, run humanization, and push AI score toward 15%.</p>
    </div>

    <button type="button" class="ghost-btn" @click="$emit('logout')">Log out</button>
  </header>
</template>

<style scoped>
.workspace-header {
  border: 1px solid var(--line-subtle);
  background: linear-gradient(180deg, #ffffff, #fafcff);
  border-radius: 1.1rem;
  padding: 1rem;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.eyebrow {
  font-size: 0.69rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-soft);
  font-weight: 700;
}

.title {
  font-size: clamp(1.02rem, 1.5vw, 1.28rem);
  font-weight: 750;
  color: var(--text-main);
  margin-top: 0.13rem;
}

.subtitle {
  margin-top: 0.2rem;
  font-size: 0.76rem;
  color: var(--text-muted);
}

.ghost-btn {
  border: 1px solid var(--line-subtle);
  background: #fff;
  color: var(--text-main);
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 0.72rem;
  height: 2rem;
  padding: 0 0.78rem;
  cursor: pointer;
}

@media (max-width: 900px) {
  .workspace-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

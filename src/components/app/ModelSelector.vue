<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: 'standard',
  },
  isPremium: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'upgrade-request'])

function selectModel(value) {
  if (value === 'premium' && !props.isPremium) {
    emit('upgrade-request')
    return
  }
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="model-selector">
    <button
      type="button"
      class="model-btn"
      :class="{ active: modelValue === 'standard' }"
      @click="selectModel('standard')"
    >
      <span class="model-title">Standard</span>
      <span class="model-subtitle">Fast and balanced</span>
    </button>

    <button
      type="button"
      class="model-btn premium"
      :class="{ active: modelValue === 'premium', locked: !isPremium }"
      @click="selectModel('premium')"
    >
      <span class="premium-badge">Premium</span>
      <span class="model-title">GPT-Plus</span>
      <span class="model-subtitle">{{ isPremium ? 'Highest quality' : 'Unlock advanced quality' }}</span>
      <span v-if="!isPremium" class="lock">Locked</span>
    </button>
  </div>
</template>

<style scoped>
.model-selector {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.model-btn {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  align-items: flex-start;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--line-subtle);
  border-radius: 0.8rem;
  background: var(--surface);
  color: var(--text-main);
  text-align: left;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.model-btn:hover {
  border-color: var(--line-strong);
  box-shadow: 0 4px 14px rgba(21, 34, 72, 0.08);
}

.model-btn.active {
  border-color: var(--brand-500);
  box-shadow: 0 0 0 2px rgba(69, 112, 255, 0.18);
}

.model-btn.premium {
  background: linear-gradient(130deg, rgba(31, 57, 131, 0.96), rgba(57, 95, 188, 0.92));
  color: #eaf1ff;
  border-color: rgba(163, 191, 255, 0.45);
}

.model-btn.premium.locked {
  cursor: pointer;
}

.model-title {
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.model-subtitle {
  font-size: 0.7rem;
  opacity: 0.86;
}

.premium-badge {
  position: absolute;
  top: -0.38rem;
  right: 0.55rem;
  border-radius: 999px;
  background: linear-gradient(140deg, #ffd882, #ffb96a);
  color: #482500;
  font-size: 0.62rem;
  font-weight: 800;
  padding: 0.16rem 0.42rem;
  letter-spacing: 0.02em;
}

.lock {
  position: absolute;
  bottom: 0.55rem;
  right: 0.6rem;
  font-size: 0.62rem;
  opacity: 0.84;
}
</style>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  isPremium: {
    type: Boolean,
    default: false,
  },
  usageUsed: {
    type: Number,
    default: 0,
  },
  usageLimit: {
    type: Number,
    default: 30,
  },
})

const emit = defineEmits(['open-billing', 'upgrade'])

const usagePercent = computed(() => {
  if (!props.usageLimit) return 0
  const raw = (props.usageUsed / props.usageLimit) * 100
  return Math.min(100, Math.max(0, raw))
})
</script>

<template>
  <div class="billing-card">
    <div class="billing-top">
      <p class="plan-label">Current plan</p>
      <span class="plan-tag" :class="{ premium: isPremium }">
        {{ isPremium ? 'Premium' : 'Starter' }}
      </span>
    </div>

    <div class="usage-row">
      <span class="usage-title">Monthly usage</span>
      <span class="usage-value">{{ usageUsed }}/{{ usageLimit }} requests</span>
    </div>
    <div class="usage-track">
      <div class="usage-fill" :style="{ width: `${usagePercent}%` }"></div>
    </div>

    <div class="billing-actions">
      <button
        v-if="!isPremium"
        type="button"
        class="upgrade-btn"
        @click="$emit('upgrade')"
      >
        Upgrade to Premium
      </button>
      <button type="button" class="manage-btn" @click="$emit('open-billing')">
        {{ isPremium ? 'Manage subscription' : 'View billing' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.billing-card {
  border: 1px solid rgba(157, 176, 215, 0.38);
  background: linear-gradient(180deg, #f9fbff 0%, #f5f8ff 100%);
  border-radius: 1rem;
  padding: 0.9rem;
  display: grid;
  gap: 0.7rem;
}

.billing-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.plan-label {
  font-size: 0.73rem;
  color: var(--text-muted);
  letter-spacing: 0.01em;
}

.plan-tag {
  border-radius: 999px;
  border: 1px solid rgba(87, 113, 171, 0.25);
  background: #eef3ff;
  color: #3c5491;
  font-size: 0.67rem;
  font-weight: 700;
  padding: 0.2rem 0.52rem;
}

.plan-tag.premium {
  border-color: rgba(255, 181, 72, 0.4);
  background: linear-gradient(130deg, #fff2d5, #ffe5b0);
  color: #754208;
}

.usage-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.71rem;
}

.usage-title {
  color: var(--text-muted);
}

.usage-value {
  color: var(--text-main);
  font-weight: 600;
}

.usage-track {
  width: 100%;
  height: 0.42rem;
  border-radius: 999px;
  background: rgba(120, 148, 220, 0.22);
  overflow: hidden;
}

.usage-fill {
  height: 100%;
  background: linear-gradient(140deg, #3f72ff, #63b0ff);
  border-radius: inherit;
}

.billing-actions {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.upgrade-btn,
.manage-btn {
  border-radius: 0.72rem;
  border: 0;
  height: 2rem;
  font-size: 0.71rem;
  font-weight: 700;
  cursor: pointer;
}

.upgrade-btn {
  background: linear-gradient(140deg, #2e56d8, #4276ff);
  color: #fff;
}

.manage-btn {
  background: #e9efff;
  color: #29437f;
}
</style>

<script setup>
defineEmits(['sign-in', 'sign-up'])
</script>

<template>
  <div class="flex items-center gap-2">
    <button
      @click="$emit('sign-in')"
      class="px-4 py-1.5 text-sm font-medium text-white/90 hover:text-white rounded-full border border-white/30 hover:border-white/60 hover:bg-white/10 transition-all duration-200"
    >
      Sign In
    </button>
    <button
      @click="$emit('sign-up')"
      class="px-4 py-1.5 text-sm font-medium bg-white text-gray-800 rounded-full hover:bg-white/90 transition-all duration-200 shadow-sm"
    >
      Sign Up
    </button>
  </div>
</template>

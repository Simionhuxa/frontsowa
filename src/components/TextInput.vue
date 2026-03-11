<template>
  <div
    class="w-full h-full flex flex-col rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
  >
    <textarea
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      :placeholder="
        text_type === 'generate'
          ? 'Enter or paste your prompt here...'
          : 'Enter or paste your text here and click Humanize...'
      "
      class="w-full h-full px-6 py-6 bg-transparent border-none outline-none resize-none text-gray-700 placeholder-gray-400 text-lg"
    ></textarea>
  </div>
</template>

<script setup>
defineProps(['text_type', 'modelValue'])
defineEmits(['update:modelValue'])
</script>

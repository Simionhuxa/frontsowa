<template>
  <div class="flex shadow-md py-4 px-4 sm:px-10 min-h-[50px] tracking-wide relative z-50">
    <div class="flex flex-wrap items-center justify-between gap-5 w-full">
      <h1 class="font-medium text-white block text-[26px]">🦉 Sowa</h1>
      <!-- Auth slot: either AuthButtons or UserMenu goes here -->
      <slot name="auth" />
    </div>
  </div>
</template>


<script setup lang="ts">
defineProps<{
  viewMode: 'chat' | 'history'
  isMaximized: boolean
}>()

const emit = defineEmits<{
  (e: 'toggleView'): void
  (e: 'toggleMaximize'): void
  (e: 'newChat'): void
}>()
</script>

<template>
  <div class="flex flex-col gap-3 py-6 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]">
    <div
        class="flex flex-col gap-2 p-1.5 rounded-full backdrop-blur-xl shadow-2xl border transition-all duration-300"
        :style="{
          backgroundColor: 'color-mix(in srgb, var(--color-surface) 80%, transparent)',
          borderColor: 'rgba(255,255,255,0.08)',
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)'
        }"
    >
      <button
          @click="emit('newChat')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-90 group relative"
          :style="{ backgroundColor: 'rgba(255,255,255,0.05)' }"
          title="Start New Chat"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             class="transition-colors group-hover:text-[var(--color-primary)]"
             :style="{ color: 'var(--color-text)' }">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>

      <button
          @click="emit('toggleView')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-90 group"
          :class="viewMode === 'history' ? 'bg-[var(--color-primary)] text-[var(--color-surface)]' : 'bg-transparent'"
          :title="viewMode === 'chat' ? 'View History' : 'Back to Chat'"
      >
        <svg v-if="viewMode === 'chat'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             class="opacity-70 group-hover:opacity-100 transition-opacity"
             :style="{ color: 'var(--color-text)' }">
          <path d="M3 3v5h5"/>
          <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/>
          <path d="M12 7v5l4 2"/>
        </svg>

        <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'var(--color-surface)' }">
          <path d="m15 18-6-6 6-6"/>
        </svg>
      </button>

      <div class="h-px w-full bg-white/10 my-0.5"></div>

      <button
          @click="emit('toggleMaximize')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 hover:bg-white/5 active:scale-90 opacity-60 hover:opacity-100"
          :title="isMaximized ? 'Minimize' : 'Maximize'"
      >
        <svg v-if="!isMaximized" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'var(--color-text)' }">
          <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'var(--color-text)' }">
          <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<style >
@import '../assets/css/style.css';
@unocss-placeholder
</style>

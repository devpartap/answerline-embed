
<script setup lang="ts">
defineProps<{
  viewMode: 'chat' | 'history'
  isMaximized: boolean
}>()

const emit = defineEmits<{
  (e: 'toggleView'): void
  (e: 'toggleMaximize'): void
  (e: 'newChat'): void
  (e: 'close'): void
}>()
</script>

<template>
  <div class="flex flex-col gap-3 py-6 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]">
    <div
        class="flex flex-col gap-1.5 p-1.5 rounded-full backdrop-blur-xl shadow-2xl border transition-all duration-300"
        :style="{
          backgroundColor: 'color-mix(in srgb, var(--color-surface) 80%, transparent)',
          borderColor: 'rgba(255,255,255,0.08)',
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)'
        }"
    >
      <button
          @click="emit('close')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-90 group relative "
          :style="{ backgroundColor: 'rgba(255,255,255,0.05)' }"
          title="Close"
      >
        <svg style="color: indianred" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><!-- Icon from Lucide by Lucide Contributors - https://github.com/lucide-icons/lucide/blob/main/LICENSE --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>
      </button>

      <button
          @click="emit('toggleView')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-90 group opacity-60 hover:opacity-100"
          :class="viewMode === 'history' ? 'bg-[var(--color-primary)] text-[var(--color-surface)]' : 'bg-transparent'"
          :title="viewMode === 'chat' ? 'View History' : 'Back to Chat'"
      >

        <svg v-if="viewMode === 'chat'" style="color: var(--color-text)" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"><!-- Icon from Lucide by Lucide Contributors - https://github.com/lucide-icons/lucide/blob/main/LICENSE --><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5m4-1v5l4 2"/></g></svg>
        <svg v-else style="color: var(--color-primary)" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><!-- Icon from Lucide by Lucide Contributors - https://github.com/lucide-icons/lucide/blob/main/LICENSE --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 19V5m10 1l-6 6l6 6m-6-6h14"/></svg>
      </button>

      <button
          @click="emit('toggleMaximize')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300  active:scale-90 hover:scale-110 active:scale-90 opacity-60 hover:opacity-100"
          :title="isMaximized ? 'Minimize' : 'Maximize'"
      >
        <svg v-if="!isMaximized" style="color: var(--color-text)" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><!-- Icon from Lucide by Lucide Contributors - https://github.com/lucide-icons/lucide/blob/main/LICENSE --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"/></svg>
        <svg v-else style="color: var(--color-text)" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><!-- Icon from Lucide by Lucide Contributors - https://github.com/lucide-icons/lucide/blob/main/LICENSE --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m14 10l7-7m-1 7h-6V4M3 21l7-7m-6 0h6v6"/></svg>
      </button>

      <button
          @click="emit('newChat')"
          class="w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300  active:scale-90 hover:scale-110 active:scale-90 "
          title="New Chat"
      >
        <svg style="color: white" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><!-- Icon from Lucide by Lucide Contributors - https://github.com/lucide-icons/lucide/blob/main/LICENSE --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14m-7-7v14"/></svg>
      </button>
    </div>
  </div>
</template>

<style >
@import '../assets/css/style.css';
@unocss-placeholder
</style>

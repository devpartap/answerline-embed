<script setup lang="ts">
// components/Shared/AnswerLine/WindowSidebar.vue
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
  <div class="flex flex-col gap-3 py-4">
    <!-- Floating Action Dock -->
    <div
        class="flex flex-col gap-1 p-1.5 rounded-[32px] backdrop-blur-md shadow-lg border border-3 transition-all duration-300"
        :style="{
          backgroundColor: 'var(--color-background)',
          borderColor: 'var(--color-primary)',
          color: 'var(--color-text)'
    }"
    >
      <!-- New Chat -->
      <button
          @click="emit('newChat')"
          class="p-2.5 rounded-full transition-all duration-200 hover:bg-black/5 active:scale-95 group relative"
          title="Start New Chat"
      >

<!--        <span class="i-line-md:plus h-[38px] w-[38px] color-[var(&#45;&#45;color-text)]"></span>-->

        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'var(--color-text)' }">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>


        <!-- Tooltip -->

      </button>

      <!-- History Toggle -->
      <button
          @click="emit('toggleView')"
          class="p-2.5 rounded-full transition-all duration-200 hover:bg-black/5 active:scale-95 group relative"
          :class="viewMode === 'history' ? 'bg-black/5' : ''"
          :title="viewMode === 'chat' ? 'View History' : 'Back to Chat'"
      >
        <svg v-if="viewMode === 'chat'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'color-[var(--color-text)]' }">
          <line x1="8" y1="6" x2="21" y2="6"></line>
          <line x1="8" y1="12" x2="21" y2="12"></line>
          <line x1="8" y1="18" x2="21" y2="18"></line>
          <line x1="3" y1="6" x2="3.01" y2="6"></line>
          <line x1="3" y1="12" x2="3.01" y2="12"></line>
          <line x1="3" y1="18" x2="3.01" y2="18"></line>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'var(--color-primary)' }">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>

      </button>

      <!-- Maximize Toggle -->
      <button
          @click="emit('toggleMaximize')"
          class="p-2.5 rounded-full transition-all duration-200 hover:bg-black/5 active:scale-95 group relative"
          :title="isMaximized ? 'Minimize' : 'Maximize'"
      >
        <svg v-if="!isMaximized" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'color-[var(--color-text)]' }">
          <polyline points="15 3 21 3 21 9"></polyline>
          <polyline points="9 21 3 21 3 15"></polyline>
          <line x1="21" y1="3" x2="14" y2="10"></line>
          <line x1="3" y1="21" x2="10" y2="14"></line>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             :style="{ color: 'var(--color-primary)' }">
          <polyline points="4 14 10 14 10 20"></polyline>
          <polyline points="20 10 14 10 14 4"></polyline>
          <line x1="14" y1="10" x2="21" y2="3"></line>
          <line x1="3" y1="21" x2="10" y2="14"></line>
        </svg>


      </button>
    </div>
  </div>
</template>

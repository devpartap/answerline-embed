<!-- components/Shared/AnswerLine/Widget.vue -->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAnswerLine } from '~/composables/useAnswerLine'

const isOpen = ref(false)
const { checkServerStatus } = useAnswerLine()

const toggleChat = () => {
  isOpen.value = !isOpen.value
}

watch(isOpen, (newVal) => {
  if (newVal) checkServerStatus()
})
</script>

<template>
  <div class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 font-sans text-base antialiased">
    <!-- Chat Window -->
    <shared-answerline-window
        :is-open="isOpen"
        @close="isOpen = false"
    />

    <!-- Toggle Button -->
    <button
        @click="toggleChat"
        v-motion
        :initial="{ scale: 0 }"
        :enter="{ scale: 1, transition: { type: 'spring', stiffness: 250, damping: 20 } }"
        :hover="{ scale: 1.05 }"
        :tapped="{ scale: 0.95 }"
        class="relative flex h-14 w-14 items-center justify-center rounded-full shadow-lg shadow-black/20 focus:outline-none ring-offset-2 focus:ring-2"
        :style="{
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-surface)',
        '--tw-ring-color': 'var(--color-primary)'
      }"
    >
      <svg
          v-if="!isOpen"
          xmlns="http://www.w3.org/2000/svg"
          width="28" height="28"
          viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"
          class="absolute transition-all duration-300 rotate-0 scale-100"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>

      <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="28" height="28"
          viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"
          class="absolute transition-all duration-300 rotate-90 scale-100"
      >
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import {ref, watch} from 'vue'
import {useAnswerLine} from "./composables/useAnswerLine.ts";

const isOpen = ref(false)
const {checkServerStatus} = useAnswerLine()

const toggleChat = () => {
  isOpen.value = !isOpen.value
}

watch(isOpen, (newVal) => {
  if (newVal) checkServerStatus()
})

import {defineAsyncComponent} from 'vue'

const ChatWindow = defineAsyncComponent(() =>
    import('./components/window.ce.vue')
)
</script>

<template>
  <div class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 font-sans text-base antialiased p-5">
    <!-- Chat Window Placeholder -->
    <div v-if="isOpen" class="relative">
      <ChatWindow
          :is-open="isOpen"
          @close="isOpen = false"
      />
    </div>

    <!-- Toggle Button -->
    <button
        @click="toggleChat"
        class="chat-toggle-btn relative flex h-14 w-14 items-center justify-center rounded-full shadow-lg border-none cursor-pointer focus:outline-none focus:shadow-[0_0_0_2px_var(--color-primary)] focus:outline-offset-2 transition-all duration-300 ease-in-out hover:scale-110 hover:shadow-xl active:scale-95"
        :style="{ backgroundColor: 'var(--color-primary)', color: 'var(--color-text)' }"
    >
      <span
          v-if="!isOpen"
          class="i-line-md-chat-twotone w-[34px] h-[34px] color-[var(--color-text)]"
      ></span>

      <span
          v-else
          class="i-line-md:close w-[34px] h-[34px] color-[var(--color-text)]"
      ></span>
    </button>
  </div>
</template>

<style>
@import 'assets/css/style.css';

@unocss-placeholder
</style>

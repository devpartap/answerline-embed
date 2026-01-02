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
  <!--
    NOTE: 'font-sans' might look different if you don't load a font.
    Widget best practice: Use system fonts or load your own in css.
  -->
  <div class="widget-container">

    <!-- Chat Window Placeholder -->
    <div v-if="isOpen" class="chat-window-placeholder">
      <ChatWindow
          :is-open="isOpen"
          @close="isOpen = false"
      />
    </div>

    <!-- Toggle Button -->
    <button
        @click="toggleChat"
        class="toggle-button"
    >
      <!-- Icon: Closed state -->
      <svg
          v-if="!isOpen"
          xmlns="http://www.w3.org/2000/svg"
          width="28" height="28"
          viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"
          class="icon icon-closed"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>

      <!-- Icon: Open state -->
      <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="28" height="28"
          viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round"
          class="icon icon-open"
      >
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  </div>
</template>

<style>
@import 'assets/css/style.css';

@unocss-placeholder
.widget-container {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  z-index: 50;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1rem;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 1rem;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  padding: 1.25rem;
}

.chat-window-placeholder {
  width: 16rem;
  height: 16rem;
  background-color: white;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  padding: 1rem;
}

.toggle-button {
  position: relative;
  display: flex;
  height: 3.5rem;
  width: 3.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  background-color: var(--color-primary);
  color: var(--color-surface);
  border: none;
  cursor: pointer;
}

.toggle-button:focus {
  outline: none;
  box-shadow: 0 0 0 2px var(--color-primary);
  outline-offset: 2px;
}

.icon {
  position: absolute;
  transition: all 0.3s ease;
}

.icon-closed {
  transform: rotate(0deg) scale(1);
}

.icon-open {
  transform: rotate(90deg) scale(1);
}
</style>
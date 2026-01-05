<!-- components/Shared/AnswerLine/Input.vue -->
<script setup lang="ts">
import {ref, nextTick} from 'vue'

const props = defineProps<{
  isLoading: boolean
  isOffline: boolean
}>()

const emit = defineEmits<{ (e: 'send', text: string): void }>()
const userInput = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

const adjustHeight = async () => {
  await nextTick()
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = `${Math.min(textareaRef.value.scrollHeight, 200)}px`
  }
}

const handleSubmit = () => {
  if (!userInput.value.trim() || props.isLoading || props.isOffline) return
  emit('send', userInput.value)
  userInput.value = ''
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
  }
}

const handleInput = () => {
  adjustHeight()
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSubmit()
  }
}
</script>

<template>
  <div
      class="p-3 border-t flex gap-2 items-end transition-all duration-300 ease-in-out"
      :style="{ backgroundColor: 'var(--color-surface)', borderColor: 'rgba(0,0,0,0.05)' }"
  >
    <textarea
        ref="textareaRef"
        v-model="userInput"
        @input="handleInput"
        @keydown="handleKeydown"
        :placeholder="isOffline ? 'Connecting...' : 'Ask a question...'"
        :disabled="isLoading || isOffline"
        rows="1"
        class="flex-1 text-sm bg-transparent outline-none px-3 py-2 rounded-lg transition-all duration-300 ease-in-out focus:bg-black/5 placeholder:opacity-40 resize-none overflow-y-auto outline-none focus:outline-none focus:ring-0 focus:border-transparent "
        :style="{ color: 'var(--color-text)', minHeight: '40px', maxHeight: '200px' }"
    />

    <button
        @click="handleSubmit"
        :disabled="!userInput.trim() || isLoading || isOffline"
        class="rounded-lg p-2.5 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm hover:shadow-md flex-shrink-0"
        :style="{ backgroundColor: 'var(--color-primary)', color: 'var(--color-surface)' }"
    >
      <svg v-if="isLoading" class="animate-spin" xmlns="http://www.w3.org/2000/svg" width="18" height="18"
           viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
      </svg>
      <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
      </svg>
    </button>
  </div>
</template>

<style>
@import '../assets/css/style.css';
@unocss-placeholder
</style>
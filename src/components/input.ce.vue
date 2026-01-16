<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'

const props = defineProps<{
  isLoading: boolean
  isOffline: boolean
}>()

const emit = defineEmits<{ (e: 'send', text: string): void }>()
const userInput = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

// Auto-grow logic
const adjustHeight = async () => {
  await nextTick()
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    const newHeight = Math.min(textareaRef.value.scrollHeight, 150)
    textareaRef.value.style.height = `${newHeight}px`
  }
}

const handleSubmit = () => {
  if (!userInput.value.trim() || props.isLoading || props.isOffline) return
  emit('send', userInput.value)
  userInput.value = ''
  // Reset height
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

// Reset if loading finishes
watch(() => props.isLoading, (val) => {
  if (!val) nextTick(() => textareaRef.value?.focus())
})
</script>

<template>
  <div class="flex items-end gap-2 w-full relative">
    <textarea
        ref="textareaRef"
        v-model="userInput"
        @input="handleInput"
        @keydown="handleKeydown"
        :placeholder="isOffline ? 'Connection lost...' : 'Ask a follow-up...'"
        :disabled="isLoading || isOffline"
        rows="1"
        class="flex-1 bg-transparent border-0 outline-none ring-0 px-4 py-3.5 text-[14px] resize-none overflow-y-auto placeholder:text-white/30"
        :style="{
          color: 'var(--color-text)',
          minHeight: '48px',
          maxHeight: '150px'
        }"
    />

    <div class="p-1.5 pb-2">
      <button
          @click="handleSubmit"
          :disabled="!userInput.trim() || isLoading || isOffline"
          class="flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300 shadow-md group relative overflow-hidden"
          :class="{
            'opacity-50 cursor-not-allowed grayscale': !userInput.trim() && !isLoading,
            'cursor-not-allowed': isLoading || isOffline,
            'hover:scale-105 hover:shadow-lg active:scale-95': userInput.trim() && !isLoading
          }"
          :style="{
            backgroundColor: isLoading ? 'transparent' : 'var(--color-primary)',
            color: 'var(--color-surface)'
          }"
      >
        <svg v-if="isLoading" class="animate-spin relative z-10" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" style="stroke: var(--color-text)"></path>
        </svg>

        <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             class="relative z-10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>

        <div v-if="!isLoading && userInput.trim()" class="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </button>
    </div>
  </div>
</template>

<style >
@import '../assets/css/style.css';
@unocss-placeholder
/* Remove default scrollbar for sleek look */
textarea::-webkit-scrollbar {
  width: 4px;
}
textarea::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}
textarea:focus {
  outline: none;
  box-shadow: none;
}
</style>

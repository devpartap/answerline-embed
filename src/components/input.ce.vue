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
        <svg v-if="isLoading" style="color: var(--color-text)" xmlns="http://www.w3.org/2000/svg" width=22 height="22" viewBox="0 0 24 24"><!-- Icon from SVG Spinners --><path fill="currentColor" d="M12,23a9.63,9.63,0,0,1-8-9.5,9.51,9.51,0,0,1,6.79-9.1A1.66,1.66,0,0,0,12,2.81h0a1.67,1.67,0,0,0-1.94-1.64A11,11,0,0,0,12,23Z"><animateTransform attributeName="transform" dur="0.75s" repeatCount="indefinite" type="rotate" values="0 12 12;360 12 12"/></path></svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" class="relative z-10 transition-transform duration-300 group-hover:translate-x-0.3 group-hover:-translate-y-0.3" viewBox="0 0 24 24"><!-- Icon from Lucide --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11zm7.318-19.539l-10.94 10.939"/></svg>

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

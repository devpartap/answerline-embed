<script setup lang="ts">
import { ref, watch} from 'vue'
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
import {  widget_config } from './store/store.ts'

const ChatWindow = defineAsyncComponent(() =>
    import('./components/window.ce.vue')
)

console.log(widget_config.tokenId)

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
        class="chat-toggle-btn relative flex h-32 w-32 items-center justify-center rounded-full shadow-lg border-none cursor-pointer focus:outline-none focus:shadow-[0_0_0_2px_var(--color-primary)] focus:outline-offset-2 transition-all duration-300 ease-in-out hover:scale-110 hover:shadow-xl active:scale-95"
    >
      <img src="/public/icon.avif" loading="lazy" alt="icon" class="w-[100%] h-auto" />
<!--      <span-->
<!--          v-if="!isOpen"-->
<!--          class="i-line-md-chat-twotone w-[34px] h-[34px] color-[var(&#45;&#45;color-text)]"-->
<!--      ></span>-->

<!--      <span-->
<!--          v-else-->
<!--          class="i-line-md:close w-[34px] h-[34px] color-[var(&#45;&#45;color-text)]"-->
<!--      ></span>-->
    </button>
  </div>
</template>

<style>
@import 'assets/css/style.css';

@unocss-placeholder
</style>

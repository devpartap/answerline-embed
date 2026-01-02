<!-- components/Shared/AnswerLine/Window.vue -->
<script setup lang="ts">
import {ref, watch, nextTick, computed} from 'vue'
import {useAnswerLine} from "../composables/useAnswerLine.ts";

defineProps<{ isOpen: boolean }>()
defineEmits(['close'])

const {
  currentMessages,
  isLoading,
  serverStatus,
  sendMessage,
  startNewSession,
  loadSession,
  activeSessionId
} = useAnswerLine()

// 'chat' or 'history'
const viewMode = ref<'chat' | 'history'>('chat')
const chatBodyRef = ref<HTMLElement | null>(null)
const isMaximized = ref(false)

// Computed title
const headerTitle = computed(() => {
  if (viewMode.value === 'history') return 'History'
  return activeSessionId.value ? 'Chat' : 'New Chat'
})

// Auto-scroll
const scrollToBottom = async () => {
  await nextTick()
  if (chatBodyRef.value) chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
}
watch([currentMessages, isLoading, viewMode], () => {
  if (viewMode.value === 'chat') scrollToBottom()
}, {deep: true})

// Actions
const handleNewChat = () => {
  startNewSession()
  viewMode.value = 'chat'
}

const handleSelectSession = (id: string) => {
  loadSession(id)
  viewMode.value = 'chat'
}

const toggleView = () => {
  viewMode.value = viewMode.value === 'chat' ? 'history' : 'chat'
}

const toggleMaximize = () => {
  isMaximized.value = !isMaximized.value
}
</script>

<template>

  <div
      v-if="isOpen"
      class="flex flex-col overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10 font-sans transition-all duration-300 ease-in-out"
      :class="isMaximized ? 'h-[80vh] max-h-[1000px] w-auto aspect-[0.55]'  : 'h-[600px] w-auto aspect-[0.55]'"
      :style="{ backgroundColor: 'var(--color-surface)' }"
  >
    <!-- Header -->
    <div
        class="flex items-center justify-between px-4 py-3 shrink-0 relative z-10"
        :style="{ backgroundColor: 'var(--color-primary)', color: 'var(--color-surface)' }"
    >
      <div class="flex items-center gap-3">
        <!-- History Toggle Button -->
        <button
            @click="toggleView"
            class="p-1.5 rounded-full hover:bg-white/10 transition-colors"
            :title="viewMode === 'chat' ? 'View History' : 'Back to Chat'"
        >
          <svg v-if="viewMode === 'chat'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>

        <div class="flex flex-col">
          <span class="font-bold text-base leading-tight">{{ headerTitle }}</span>
          <div class="flex items-center gap-1.5 mt-0.5">
             <span
                 class="block w-1.5 h-1.5 rounded-full shadow-sm"
                 :class="{
                    'bg-green-400': serverStatus === 'online',
                    'bg-red-400': serverStatus === 'offline',
                    'bg-yellow-400 animate-pulse': serverStatus === 'checking'
                }"
             ></span>
            <span class="text-[10px] opacity-80 font-medium tracking-wide uppercase">
                {{ serverStatus === 'online' ? 'Online' : 'Offline' }}
            </span>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-1">
        <!-- New Chat Button -->
        <button
            @click="handleNewChat"
            class="p-1.5 rounded-full hover:bg-white/10 transition-colors"
            title="Start New Chat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>

        <!-- Maximize/Minimize Button -->
        <button
            @click="toggleMaximize"
            class="p-1.5 rounded-full hover:bg-white/10 transition-colors"
            :title="isMaximized ? 'Minimize' : 'Maximize'"
        >
          <svg v-if="!isMaximized" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 3 21 3 21 9"></polyline>
            <polyline points="9 21 3 21 3 15"></polyline>
            <line x1="21" y1="3" x2="14" y2="10"></line>
            <line x1="3" y1="21" x2="10" y2="14"></line>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="4 14 10 14 10 20"></polyline>
            <polyline points="20 10 14 10 14 4"></polyline>
            <line x1="14" y1="10" x2="21" y2="3"></line>
            <line x1="3" y1="21" x2="10" y2="14"></line>
          </svg>
        </button>

        <!-- Close Button -->
        <button
            @click="$emit('close')"
            class="p-1.5 rounded-full hover:bg-white/10 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <!-- MAIN CONTENT AREA -->
    <div
        class="flex-1 overflow-hidden flex flex-col relative"
        :style="{ backgroundColor: 'color-mix(in srgb, var(--color-background) 95%, white)' }"
    >
      <!-- MODE: HISTORY LIST -->
      <shared-answerline-history
          v-if="viewMode === 'history'"
          @select="handleSelectSession"
      />

      <!-- MODE: CHAT MESSAGES -->
      <div
          v-else
          ref="chatBodyRef"
          class="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scroll-smooth"
      >
        <!-- Welcome (Empty State) -->
        <div
            v-if="currentMessages.length === 0"
            class="my-auto text-center px-6 opacity-60"
        >
          <div class="w-12 h-12 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-3"
               :style="{color: '#ffffff'}">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <p class="text-sm font-medium" :style="{color: '#ffffff'}">Start a new conversation</p>
        </div>

        <!-- Messages -->
        <div
            v-for="(msg, index) in currentMessages"
            :key="index"
            class="max-w-[85%] px-3.5 py-2.5 shadow-sm text-sm leading-relaxed break-words"
            :class="[
                msg.role === 'user' ? 'self-end rounded-2xl rounded-tr-sm' : 'self-start rounded-2xl rounded-tl-sm',
                msg.isError ? 'ring-1 ring-red-400/50 bg-red-50 text-red-600' : ''
            ]"
            :style="msg.role === 'user' && !msg.isError
                ? { backgroundColor: 'var(--color-primary)', color: 'var(--color-surface)' }
                : !msg.isError
                    ? { backgroundColor: 'var(--color-surface)', color: 'var(--color-text)' }
                    : {}"
        >
          <!-- User messages usually remain plain text, AI messages are HTML -->
          <div
              v-if="msg.role === 'assistant'"
              class="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0"
              v-html="msg.content"
          ></div>
          <div v-else>
            {{ msg.content }}
          </div>
        </div>


        <!-- Loading Indicator -->
        <div v-if="isLoading" class="self-start max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm"
             :style="{ backgroundColor: 'var(--color-surface)' }">
          <div class="flex gap-1.5">
            <span class="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce"></span>
            <span class="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce [animation-delay:0.15s]"></span>
            <span class="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce [animation-delay:0.3s]"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Input Area (Only show in Chat mode) -->
    <shared-answerline-input
        v-if="viewMode === 'chat'"
        :is-loading="isLoading"
        :is-offline="serverStatus === 'offline'"
        @send="sendMessage"
    />

    <div class="py-1.5 text-center border-t border-black/5" :style="{ backgroundColor: 'var(--color-surface)' }">
      <p class="text-[9px] font-semibold tracking-wider opacity-40 uppercase" :style="{ color: 'var(--color-text)' }">
        Powered by AnswerLine
      </p>
    </div>
  </div>
</template>
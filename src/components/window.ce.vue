<script setup lang="ts">
// components/Shared/AnswerLine/Window.vue
import { ref, watch, nextTick } from 'vue'
import { useAnswerLine } from "../composables/useAnswerLine.ts"
import Toolbar from "./toolbar.vue"
import history from "../components/history.ce.vue"
import ChatInput from "../components/input.ce.vue"

defineProps<{ isOpen: boolean }>()
defineEmits(['close'])

const {
  currentMessages,
  isLoading,
  serverStatus,
  sendMessage,
  startNewSession,
  loadSession,
  // activeSessionId
} = useAnswerLine()

// 'chat' or 'history'
const viewMode = ref<'chat' | 'history'>('chat')
const chatBodyRef = ref<HTMLElement | null>(null)
const isMaximized = ref(false)

const starterOptions = [
  { label: 'Know about our services', message: 'What are your services?' },
  { label: 'Who are our biggest customers', message: 'Who are your biggest customers?' },
  { label: 'Can you help me with my problem', message: 'Can you help me with my problem?' },
  { label: 'What are the top brands we have worked with', message: 'What are the top brands you have worked with?' },
]

// Computed title (still useful for internal logic if needed)
// const headerTitle = computed(() => {
//   if (viewMode.value === 'history') return 'History'
//   return activeSessionId.value ? 'Chat' : 'New Chat'
// })

// Helper to check if this is the latest assistant message
const isLatestAssistantMessage = (index: number) => {
  if (currentMessages.value[index]!.role !== 'assistant') return false
  // Find if there's any assistant message after this one
  for (let i = index + 1; i < currentMessages.value.length; i++) {
    if (currentMessages.value[i]!.role === 'assistant') return false
  }
  return true
}

// Auto-scroll logic
const scrollToBottom = async () => {
  await nextTick()
  if (chatBodyRef.value) {
    chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
  }
}

watch([currentMessages, isLoading, viewMode], () => {
  if (viewMode.value === 'chat') scrollToBottom()
}, { deep: true })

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

const handleNextQuestionClick = (question: string) => {
  sendMessage(question)
}

</script>

<template>
  <!-- Wrapper: Flex container to hold Sidebar + Main Window side-by-side -->
  <div
      v-if="isOpen"
      class="flex items-start gap-3 font-sans transition-all duration-500 ease-out animate-scale-in  shadow-2xl shadow-black"
      :class="isMaximized ? 'h-[85vh] max-h-[1000px] w-auto aspect-[0.7]' : 'h-[650px] max-h-[60vh] w-auto aspect-[0.65]'"
  >

    <!-- LEFT SIDEBAR (Floating Buttons) -->
    <Toolbar
        :view-mode="viewMode"
        :is-maximized="isMaximized"
        @toggle-view="toggleView"
        @toggle-maximize="toggleMaximize"
        @new-chat="handleNewChat"
        class="sticky top-0 z-50"
    />

    <!-- RIGHT MAIN WINDOW -->
    <div
        class="flex-1 h-full flex flex-col overflow-hidden rounded-[32px] shadow-2xl ring-1 border-3 border-[var(--color-primary)]"
        :style="{
        backgroundColor: 'var(--color-background)',
        borderColor: ' var(--color-primary) ',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }"
    >
      <!-- Tiny Status Bar (Minimal Header replacement just for Status) -->
      <div
          class="absolute top-5 right-6 z-30 flex items-center gap-2 pointer-events-none mix-blend-difference"
          style="color: var(--color-text-dark);"
      >
        <span class="text-[10px] font-bold tracking-wider opacity-40 uppercase">
          {{ serverStatus === 'online' ? 'Online' : 'Offline' }}
        </span>
        <span
            class="block w-1.5 h-1.5 rounded-full shadow-sm"
            :class="{
              'bg-emerald-500': serverStatus === 'online',
              'bg-red-500': serverStatus === 'offline',
              'bg-amber-400': serverStatus === 'checking'
          }"
        ></span>
      </div>

      <!-- MAIN CONTENT AREA -->
      <div
          class="flex-1 overflow-hidden flex flex-col relative"
          :style="{ backgroundColor: 'var(--color-background)' }"
      >
        <history
            v-if="viewMode === 'history'"
            @select="handleSelectSession"
            class="animate-slide-in h-full pt-10"
        />

        <template v-else>
          <!-- Chat Area -->
          <div
              ref="chatBodyRef"
              class="flex-1 overflow-y-auto px-6 pt-12 flex flex-col gap-6 scroll-smooth custom-scrollbar relative z-0"
              style="padding-bottom: 110px;"
          >
            <!-- Welcome Screen -->
            <div
                v-if="currentMessages.length === 0"
                class="flex flex-col justify-center h-full pb-10"
            >
              <!-- Facepile -->
              <div class="flex -space-x-4 mb-8 justify-center opacity-90 animate-fade-in-up" style="animation-delay: 0ms">
                <img class="w-14 h-14 rounded-full border-4 object-cover shadow-sm z-30"
                     :style="{ borderColor: 'var(--color-background)' }"
                     src="https://i.pravatar.cc/150?img=68" alt="Agent 1">
                <img class="w-14 h-14 rounded-full border-4 object-cover shadow-sm z-20"
                     :style="{ borderColor: 'var(--color-background)' }"
                     src="https://i.pravatar.cc/150?img=44" alt="Agent 2">
                <img class="w-14 h-14 rounded-full border-4 object-cover shadow-sm z-10"
                     :style="{ borderColor: 'var(--color-background)' }"
                     src="https://i.pravatar.cc/150?img=32" alt="Agent 3">
              </div>

              <div class="text-center space-y-2 mb-10 animate-fade-in-up" style="animation-delay: 100ms">
                <h2 class="text-2xl font-bold tracking-tight" :style="{ color: 'var(--color-text)' }">
                  Hello <span class="animate-wave inline-block origin-[70%_70%]">👋</span>
                </h2>
                <p class="text-sm opacity-60 max-w-[240px] mx-auto leading-relaxed" :style="{ color: 'var(--color-text)' }">
                  How can we help you today?
                </p>
              </div>

              <!-- Starter Cards -->
              <div class="grid gap-2.5 max-w-[280px] mx-auto w-full">
                <button
                    v-for="(option, index) in starterOptions"
                    :key="index"
                    @click="sendMessage(option.message)"
                    class="group text-left px-4 py-3.5 rounded-2xl border transition-all duration-300 animate-fade-in-up hover:shadow-md hover:-translate-y-0.5"
                    :style="{
                      animationDelay: `${200 + (index * 75)}ms`,
                      backgroundColor: 'var(--color-surface)',
                      borderColor: ' var(--color-text)',
                      color: 'var(--color-text)'
                    }"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-medium">{{ option.label }}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </div>
                </button>
              </div>
            </div>

            <!-- Message Stream -->
            <TransitionGroup name="msg" tag="div" class="flex flex-col gap-4">
              <div
                  v-for="(msg, index) in currentMessages"
                  :key="msg.role + index"
                  class="flex flex-col gap-2.5"
                  :class="msg.role === 'user' ? 'items-end' : 'items-start'"
              >
                <!-- Message Bubble -->
                <div
                    class="max-w-[85%] px-4 py-3 text-[13.5px] leading-relaxed shadow-sm relative group"
                    :class="[
                      msg.role === 'user' ? 'rounded-[22px] rounded-tr-[4px]' : 'rounded-[22px] rounded-tl-[4px]',
                      msg.isError ? 'ring-1 ring-red-400/50 bg-red-50 text-red-600' : ''
                    ]"
                    :style="msg.role === 'user' && !msg.isError
                      ? {
                          backgroundColor: 'var(--color-primary)',
                          color: 'var(--color-surface)',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }
                      : !msg.isError
                          ? {
                              backgroundColor: '#f1f1f1',
                              color: 'var(--color-text-dark)',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }
                          : {}"
                >
                  <div
                      v-if="msg.role === 'assistant'"
                      class="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0"
                      style="color: var(--color-text-dark)"
                      v-html="msg.content"
                  ></div>
                  <div v-else>
                    {{ msg.content }}
                  </div>
                </div>

                <!-- Next Questions (Only for latest assistant message) -->
                <TransitionGroup
                    v-if="msg.role === 'assistant' && isLatestAssistantMessage(index) && msg.next_questions && msg.next_questions.length > 0 && !isLoading"
                    name="next-question"
                    tag="div"
                    class="flex flex-col gap-2 max-w-[85%]"
                >
                  <button
                      v-for="(question, qIndex) in msg.next_questions"
                      :key="question"
                      @click="handleNextQuestionClick(question)"
                      class="group text-left px-4 py-2.5 rounded-full border text-xs font-medium transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 animate-next-question"
                      :style="{
                        animationDelay: `${400 + (qIndex * 100)}ms`,
                        backgroundColor: 'color-mix(in srgb, var(--color-surface) 60%, transparent)',
                        borderColor: 'color-mix(in srgb, var(--color-text) 15%, transparent)',
                        color: 'var(--color-text)',
                        backdropFilter: 'blur(8px)'
                      }"
                  >
                    <div class="flex items-center gap-2">

                      <span class="line-clamp-2">{{ question }}</span>
                    </div>
                  </button>
                </TransitionGroup>
              </div>
            </TransitionGroup>


            <!-- Loading Indicator -->
            <div v-if="isLoading"
                 class="self-start max-w-[60px] rounded-[22px] rounded-tl-[4px] px-4 py-3.5 shadow-sm border animate-pulse-slow"
                 :style="{
                   backgroundColor: 'var(--color-text)',
                   borderColor: 'color-mix(in srgb, var(--color-text) 5%, transparent)'
                 }"
            >
              <div class="flex gap-1.5 items-center justify-center h-full">
                <span class="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.3s]" :style="{ backgroundColor: 'color-mix(in srgb, var(--color-text-dark) 40%, transparent)' }"></span>
                <span class="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.15s]" :style="{ backgroundColor: 'color-mix(in srgb, var(--color-text-dark) 40%, transparent)' }"></span>
                <span class="w-1.5 h-1.5 rounded-full animate-bounce" :style="{ backgroundColor: 'color-mix(in srgb, var(--color-text-dark) 40%, transparent)' }"></span>
              </div>
            </div>
          </div>

          <!-- Floating Metal Dock Input -->
          <div class="absolute bottom-6 left-6 right-6 z-20">
            <div
                class="input-dock relative rounded-[26px] overflow-hidden transition-all duration-300"
                :class="serverStatus === 'offline' ? 'opacity-80 grayscale' : ''"
            >
              <ChatInput
                  :is-loading="isLoading"
                  :is-offline="serverStatus === 'offline'"
                  @send="sendMessage"
                  class="w-full"
              />
            </div>
          </div>
        </template>
      </div>

      <!-- Footer -->
      <div class="py-2.5 text-center border-t relative z-20 backdrop-blur-sm"
           :style="{
             backgroundColor: 'color-mix(in srgb, var(--color-background) 95%, transparent)',
             borderColor: 'color-mix(in srgb, var(--color-text-dark) 4%, transparent)'
           }">
        <p class="text-[9px] font-bold tracking-widest opacity-30 uppercase hover:opacity-100 transition-opacity cursor-default" :style="{ color: 'var(--color-text)' }">
          Powered by AnswerLine
        </p>
      </div>
    </div>
  </div>
</template>

<style>
@import '../assets/css/style.css';
@unocss-placeholder

  /* Re-using existing animations & styles */
.input-dock {
  background: color-mix(in srgb, var(--color-surface) 85%, transparent);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid color-mix(in srgb, var(--color-text) 40%, transparent);
  box-shadow:
      0 10px 40px -10px rgba(0,0,0,0.15),
      0 0 0 1px color-mix(in srgb, var(--color-text-dark) 3%, transparent),
      inset 0 1px 0 color-mix(in srgb, var(--color-text) 20%, transparent);
  transform: translateZ(0);
}

.input-dock:focus-within {
  background: color-mix(in srgb, var(--color-surface) 95%, transparent);
  box-shadow:
      0 20px 50px -12px rgba(0,0,0,0.2),
      0 0 0 1px color-mix(in srgb, var(--color-primary) 30%, transparent),
      inset 0 1px 0 color-mix(in srgb, var(--color-text) 40%, transparent);
  transform: translateY(-2px);
}

.custom-scrollbar::-webkit-scrollbar { width: 5px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--color-text) 10%, transparent); border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--color-text) 20%, transparent); }

.msg-enter-active { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.msg-leave-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); position: absolute; }
.msg-enter-from { opacity: 0; transform: translateY(20px) scale(0.95); }
.msg-leave-to { opacity: 0; transform: scale(0.9); }

/* Next Question Animations */
.next-question-enter-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.next-question-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.6, 1);
}
.next-question-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}
.next-question-leave-to {
  opacity: 0;
  transform: translateX(-10px) scale(0.95);
}

@keyframes nextQuestionFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animate-next-question {
  opacity: 0;
  animation: nextQuestionFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes scaleIn { from { opacity: 0; transform: scale(0.96) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
.animate-scale-in { animation: scaleIn 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }

@keyframes slideIn { from { opacity: 0; transform: translateX(-15px); } to { opacity: 1; transform: translateX(0); } }
.animate-slide-in { animation: slideIn 0.3s ease-out forwards; }

@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in-up { opacity: 0; animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

@keyframes wave { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(15deg); } 75% { transform: rotate(-10deg); } }
.animate-wave { animation: wave 1.5s ease-in-out infinite; display: inline-block; }
</style>

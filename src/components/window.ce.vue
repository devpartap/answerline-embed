<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { useAnswerLine } from "../composables/useAnswerLine.ts"
import Toolbar from "./toolbar.vue"
import history from "../components/history.ce.vue"
import ChatInput from "../components/input.ce.vue"
import {widget_config} from "../store/store.ts";


// Receive layoutMode from parent
const props = defineProps<{
  isOpen: boolean;
  layoutMode: 'floating' | 'sidebar' | 'mobile';
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'toggleLayout'): void
}>()

const { currentMessages, isLoading, serverStatus, sendMessage, startNewSession, loadSession } = useAnswerLine()
const viewMode = ref<'chat' | 'history'>('chat')
const chatBodyRef = ref<HTMLElement | null>(null)
const isMaximized = ref(false)

const starterOptions = widget_config.ui?.displayQuestions ||  [
  { label: 'Know about our services', message: 'What are your services?' },
  { label: 'What\'s our ROI & Results', message: 'What\'s our ROI & Results?' },
  { label: 'Tell Us About Your Problem', message: 'Can you help me with my problem?' },
  { label: 'Top Brands we have worked with', message: 'What are the top brands you have worked with?' },
]

const isLatestAssistantMessage = (index: number) => {
  if (currentMessages.value[index]!.role !== 'assistant') return false
  for (let i = index + 1; i < currentMessages.value.length; i++) {
    if (currentMessages.value[i]!.role === 'assistant') return false
  }
  return true
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatBodyRef.value) {
    chatBodyRef.value.scrollTo({ top: chatBodyRef.value.scrollHeight, behavior: 'smooth' })
  }
}

watch([currentMessages, isLoading, viewMode], () => {
  if (viewMode.value === 'chat') scrollToBottom()
}, { deep: true })

const handleNewChat = () => { startNewSession(); viewMode.value = 'chat' }
const handleSelectSession = (id: string) => { loadSession(id); viewMode.value = 'chat' }
const toggleView = () => { viewMode.value = viewMode.value === 'chat' ? 'history' : 'chat' }
const toggleMaximize = () => { isMaximized.value = !isMaximized.value }
const handleNextQuestionClick = (question: string) => { sendMessage(question) }

// --- Computed Classes for Layout Modes ---
const containerClasses = computed(() => {
  if (props.layoutMode === 'mobile') {
    // ADDED: max-h-[85vh] to match the height, allowing smooth transition if floating has max-h
    return 'fixed bottom-0 right-0 w-full h-[85vh] max-h-[85vh] items-end pb-0'
  }

  if (props.layoutMode === 'sidebar') {
    // ADDED: max-h-[100vh]
    // Without this, the browser tries to animate "none" -> "80vh", causing the lag.
    return 'fixed bottom-0 right-0 h-[100vh] max-h-[100vh] w-[450px] items-start pr-0'
  }

  // Default Floating
  return isMaximized.value
      ? 'fixed bottom-6 right-6 h-[85vh] max-h-[1080px] w-[calc(85vh*0.69)] items-start'
      : 'fixed bottom-6 right-6 h-[650px] max-h-[80vh] w-[450px] items-start'
})

const windowShapeClasses = computed(() => {
  if (props.layoutMode === 'mobile') return 'rounded-t-[32px] rounded-b-none h-full'
  if (props.layoutMode === 'sidebar') return 'rounded-none h-full border-y-0 border-r-0'
  return 'rounded-[32px] h-full' // Floating
})

const toolbarPosition = computed(() => {
  if(props.layoutMode === 'mobile') return 'absolute -top-20 right-4 z-50 flex-row'
  return 'sticky z-50 shrink-0 relative -left-4' // Moves toolbar slightly out to left
})

function getTransition() :string
{
  if(props.layoutMode === 'mobile')
  {
    return 'slide-up';
  }
  else if(props.layoutMode === 'sidebar')
  {
    return 'slide-right'
  }
  else
  {
    return "fade-scale"
  }
}

</script>

<template>
  <Transition
      :name="getTransition()"
  >
    <div
        v-if="isOpen"
        class="flex font-sans antialiased transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] z-[9999]"
        :class="containerClasses"
    >

      <Toolbar
          :view-mode="viewMode"
          :is-maximized="isMaximized"
          :layout-mode="layoutMode"
          @toggle-view="toggleView"
          @toggle-maximize="toggleMaximize"
          @toggle-layout="emit('toggleLayout')"
          @new-chat="handleNewChat"
          @close="emit('close')"
          class="toolbar-wrapper"
          :class="toolbarPosition"
      />

      <div
          class="group/window relative flex-1 flex flex-col overflow-hidden ring-1 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
          :class="windowShapeClasses"
          :style="{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'rgba(255,255,255,0.08)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }"
      >
        <div class="absolute -top-[20%] -right-[20%] w-[60%] h-[60%] blur-[100px] rounded-full pointer-events-none opacity-20"
             :style="(viewMode == 'chat' && currentMessages.length == 0) ? { background: 'radial-gradient(circle, var(--color-primary) 30%, transparent 70%)' } : {}"></div>

        <div v-if="viewMode == 'chat' && currentMessages.length == 0" class="absolute top-0 left-0 right-0 z-30 px-6 py-5 flex items-center justify-between pointer-events-none">
          <div class="text-[10px] font-bold tracking-widest opacity-30 uppercase" :style="{ color: 'var(--color-text)' }">{{widget_config.ui?.appName}}</div>
          <div class="flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/20 backdrop-blur-sm border border-white/5">
            <span class="w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor]" :class="{ 'bg-emerald-400 text-emerald-400': serverStatus === 'online', 'bg-rose-500 text-rose-500': serverStatus === 'offline', 'bg-amber-400 text-amber-400': serverStatus === 'checking' }"></span>
            <span class="text-[10px] font-semibold tracking-wide" :style="{ color: 'var(--color-text)' }">{{ serverStatus === 'online' ? 'Connected' : serverStatus === 'checking' ? 'Connecting' : 'Offline' }}</span>
          </div>
        </div>

        <div class="flex-1 overflow-hidden flex flex-col relative z-10">
          <history v-if="viewMode === 'history'" @select="handleSelectSession" class="animate-fade-in h-full" />

          <template v-else>
            <div ref="chatBodyRef" class="flex-1 overflow-y-auto px-6 flex flex-col gap-6 custom-scrollbar scroll-smooth" style="padding-top: 80px; padding-bottom: 120px;">
              <div v-if="currentMessages.length === 0" class="flex flex-col justify-end min-h-full pb-4">
                <div class="mb-auto mt-10 opacity-0 animate-fade-in-up" style="animation-delay: 100ms">
                  <div class="flex -space-x-3 mb-6">
                    <div v-for="(i,index) in widget_config.ui?.avatars" :key="index" class="w-10 h-10 rounded-full border-2 bg-white/10 overflow-hidden relative"><img :alt="`${index}`" :src="`${i}`" class="w-full h-full object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all" /></div>
                  </div>
                  <h1 class="text-4xl font-light tracking-tight mb-2" :style="{ color: 'var(--color-text)' }">{{widget_config.ui?.titleText}} <span class="animate-wave inline-block origin-[70%_70%]">{{widget_config.ui?.titleTextEmo}}</span></h1>
                  <p class="text-sm opacity-60 leading-relaxed max-w-xs" :style="{ color: 'var(--color-text)' }">I'm your AI concierge. Choose a topic below or type anything to get started.</p>
                </div>
                <div class="grid grid-cols-1 gap-2 w-full mt-8">
                  <button v-for="(option, index) in starterOptions" :key="index" @click="sendMessage(option.message)" class="group relative text-left p-4 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden" :style="{ animation: 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards', animationDelay: `${200 + (index * 50)}ms`, backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)', opacity: 0 }">
                    <div class="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)] to-transparent opacity-0 group-hover:opacity-5 transition-opacity duration-500"></div>
                    <div class="flex items-center justify-between relative z-10"><span class="text-sm font-medium" :style="{ color: 'var(--color-text)' }">{{ option.label }}</span>
                      <svg style="color: var(--color-primary)" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14m-7-7l7 7l-7 7"/></svg></div>
                  </button>
                </div>
              </div>

              <TransitionGroup v-else name="msg" tag="div" class="flex flex-col gap-6">
                <div v-for="(msg, index) in currentMessages" :key="msg.role + index" class="flex flex-col gap-2 max-w-[90%]" :class="msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'">
                  <div
                      class="px-5 py-3.5 text-[14px] leading-relaxed relative backdrop-blur-sm border"
                      :class="[ msg.role === 'user' ? 'rounded-[26px] rounded-br-[4px]' : 'rounded-[26px] rounded-bl-[4px]', msg.isError ? 'bg-red-500/10 border-red-500/50 text-red-100' : '' ]"
                      :style="msg.role === 'user' && !msg.isError ? { backgroundColor: 'var(--color-primary)', color: 'var(--color-surface)', borderColor: 'transparent', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' } : !msg.isError ? { backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--color-text)', borderColor: 'rgba(255,255,255,0.05)' } : {}">

                    <div v-if="msg.role === 'assistant'" class="prose prose-sm prose-invert max-w-none prose-p:leading-relaxed" v-html="msg.content"></div>
                    <div v-else class="font-medium">{{ msg.content }}</div>
                  </div>
                  <div v-if="msg.role === 'assistant' && isLatestAssistantMessage(index) && msg.next_questions?.length && !isLoading" class="flex flex-wrap gap-2 mt-1">
                    <button v-for="(question, qIdx) in msg.next_questions" :key="question" @click="handleNextQuestionClick(question)" class="text-left px-4 py-2 rounded-full border text-xs font-medium transition-all duration-300 hover:bg-[var(--color-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-surface)] animate-fade-in-up" :style="{ animationDelay: `${qIdx * 100}ms`, borderColor: 'rgba(255,255,255,0.15)', color: 'var(--color-text)' }">
                      {{ question }}
                    </button>
                  </div>
                </div>
              </TransitionGroup>

              <div v-if="isLoading && currentMessages.length > 0" class="self-start">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" style="color: var(--color-primary)" viewBox="0 0 24 24"><!-- Icon from SVG Spinners by Utkarsh Verma - https://github.com/n3r4zzurr0/svg-spinners/blob/main/LICENSE --><circle cx="4" cy="12" r="3" fill="currentColor"><animate id="SVGKiXXedfO" attributeName="cy" begin="0;SVGgLulOGrw.end+0.25s" calcMode="spline" dur="0.6s" keySplines=".33,.66,.66,1;.33,0,.66,.33" values="12;6;12"/></circle><circle cx="12" cy="12" r="3" fill="currentColor"><animate attributeName="cy" begin="SVGKiXXedfO.begin+0.1s" calcMode="spline" dur="0.6s" keySplines=".33,.66,.66,1;.33,0,.66,.33" values="12;6;12"/></circle><circle cx="20" cy="12" r="3" fill="currentColor"><animate id="SVGgLulOGrw" attributeName="cy" begin="SVGKiXXedfO.begin+0.2s" calcMode="spline" dur="0.6s" keySplines=".33,.66,.66,1;.33,0,.66,.33" values="12;6;12"/></circle></svg>
              </div>
            </div>

            <div class="absolute bottom-2 left-6 right-6 z-20">
              <div class="relative rounded-[24px] overflow-hidden transition-all duration-300 focus-within:ring-1 focus-within:ring-[var(--color-primary)]/50 focus-within:shadow-[0_0_30px_-5px_var(--color-primary)]" :class="serverStatus === 'offline' ? 'opacity-50 pointer-events-none' : ''" :style="{ background: 'rgba(11, 19, 43, 0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }">
                <ChatInput :is-loading="isLoading" :is-offline="serverStatus === 'offline'" @send="sendMessage" class="w-full text-[var(--color-text)] placeholder:text-white/20" />
              </div>
              <div class="text-center mt-3">
                <p class="text-[10px] font-medium tracking-widest opacity-20 uppercase " :style="{ color: 'var(--color-text)' }">Powered by <a href="https://answerline.in/" target="_blank" class="font-800"> AnswerLine </a></p>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style>
@import '../assets/css/style.css';
@unocss-placeholder

  /* --- Toolbar Immediate Fade Out Logic --- */
  /* When the main container starts leaving (sliding out),
     immediately set the toolbar opacity to 0 */
.slide-right-leave-active .toolbar-wrapper,
.slide-up-leave-active .toolbar-wrapper,
.fade-scale-leave-active .toolbar-wrapper {
  opacity: 0;
  transition: opacity 0.1s ease-out; /* Fast fade */
}

/* --- Transition Animations --- */

/* 1. Floating (Default) */
.fade-scale-enter-active, .fade-scale-leave-active { transition: all 0.4s cubic-bezier(0.23,1,0.32,1); }
.fade-scale-enter-from, .fade-scale-leave-to { opacity: 0; transform: translateY(20px) scale(0.95); }

/* 2. Sidebar (Slide Right) */
.slide-right-enter-active, .slide-right-leave-active { transition: transform 0.4s cubic-bezier(0.23,1,0.32,1); }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }

/* 3. Mobile (Slide Up) */
.slide-up-enter-active, .slide-up-leave-active { transition: transform 0.4s cubic-bezier(0.23,1,0.32,1); }
.slide-up-enter-from, .slide-up-leave-to { transform: translateY(100%); }

/* Standard Scrollbar & Message Animations */
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
.msg-enter-active { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.msg-leave-active { transition: all 0.3s ease-in; position: absolute; }
.msg-enter-from { opacity: 0; transform: translateY(20px) scale(0.95); }
.msg-leave-to { opacity: 0; transform: scale(0.9); }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in-up { opacity: 0; animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
@keyframes wave { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(15deg); } 75% { transform: rotate(-10deg); } }
.animate-wave { animation: wave 1.5s ease-in-out infinite; display: inline-block; }
</style>
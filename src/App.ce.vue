<script setup lang="ts">
import {ref, watch, onMounted, onUnmounted, computed, onBeforeMount} from 'vue'
import { useAnswerLine } from "./composables/useAnswerLine.ts"
import { defineAsyncComponent } from 'vue'
import { widget_config } from './store/store.ts'
import {applyTheme} from "./utils/theme.ts";



const ChatWindow = defineAsyncComponent(() => import('./components/window.ce.vue'))

const isOpen = ref(false)
const { checkServerStatus, getWidgetConfig, serverStatus } = useAnswerLine()

const active = ref(false)

onBeforeMount(async () => {
  try {
    active.value = await getWidgetConfig()
    applyTheme(widget_config.theme,document.querySelector("answerline-widget") as HTMLElement )
  }
  catch (e)
  {
    console.error("Answerline: Failed To Fetch Config: ", e)
  }
})

// --- Responsiveness & Layout Logic ---
const windowWidth = ref(window.innerWidth)
const isSidebarPreferred = ref(false) // Toggle state for desktop users

const handleResize = () => {
  windowWidth.value = window.innerWidth
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  // Auto-set sidebar if starts small (but not mobile)
  if (window.innerWidth < 900 && window.innerWidth >= 640) {
    isSidebarPreferred.value = true
  }

  console.log(`Answerline Loaded with ID ${widget_config.tokenId}`)
})
onUnmounted(() => window.removeEventListener('resize', handleResize))

const layoutMode = computed(() => {
  if (windowWidth.value < 640) return 'mobile' // Mobile Breakpoint
  if (windowWidth.value < 900) return 'sidebar' // Tablet/Laptop Breakpoint
  return isSidebarPreferred.value ? 'sidebar' : 'floating' // Desktop
})

const toggleChat = () => {
  isOpen.value = !isOpen.value
}

const toggleLayout = () => {
  if (layoutMode.value === 'mobile') return
  isSidebarPreferred.value = !isSidebarPreferred.value
}

watch(isOpen, async (newVal) => {
  if (newVal) {
    let attempts = 0
    const maxAttempts = 5
    const delay = 2000 // 2 seconds

     await checkServerStatus()

    while (serverStatus.value == "offline" && attempts < maxAttempts) {
      attempts++
      await new Promise(resolve => setTimeout(resolve, delay))
      await checkServerStatus()
    }
  }
})

</script>

<template>
  <div v-if="active" class="font-sans text-base antialiased">
    <ChatWindow
        :is-open="isOpen"
        :layout-mode="layoutMode"
        @close="isOpen = false"
        @toggle-layout="toggleLayout"
    />

    <div v-if="!isOpen" class="fixed bottom-6 right-6 z-50 p-5">
      <button
          @click="toggleChat"
          class="chat-toggle-btn relative flex h-32 w-32 items-center justify-center rounded-full border-none cursor-pointer transition-all duration-300 ease-in-out hover:scale-110 active:scale-95"
      >
        <img src="/public/icon.avif" loading="lazy" alt="icon" class="w-[100%] h-auto antialiased" />
      </button>
    </div>
  </div>
</template>

<style>
@import 'assets/css/style.css';
@unocss-placeholder
</style>
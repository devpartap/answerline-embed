<script setup lang="ts">
import { useAnswerLine } from "../composables/useAnswerLine.ts";
import { onMounted, onUnmounted, ref, computed } from "vue";

defineEmits(['select'])
const { sessionList, deleteSession } = useAnswerLine()

// --- Search Logic ---
const searchQuery = ref('')

const filteredSessions = computed(() => {
  if (!searchQuery.value) return sessionList.value
  const query = searchQuery.value.toLowerCase()
  return sessionList.value.filter(session =>
      (session.title || '').toLowerCase().includes(query)
  )
})

// --- Time Logic ---
const now = ref(Date.now())
let interval: number = 0

const getRelativeTime = (ts: number) => {
  const diff = now.value - ts
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

onMounted(() => {
  interval = setInterval(() => { now.value = Date.now() }, 60000)
})

onUnmounted(() => clearInterval(interval))
</script>

<template>
  <div class="flex flex-col h-full overflow-hidden mt-12">

    <div class="px-6 pb-2  z-20 sticky top-0">
      <div class="relative group">
        <div class="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
               class="opacity-50 group-focus-within:opacity-100 group-focus-within:text-[var(--color-primary)] transition-all"
               :style="{ color: 'var(--color-text)' }">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <input
            v-model="searchQuery"
            type="text"
            placeholder="Search history..."
            class="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-white/5 border border-white/10 focus:outline-none focus:bg-white/10 focus:border-[var(--color-primary)]/50 transition-all placeholder:text-white/20"
            :style="{ color: 'var(--color-text)' }"
        />
      </div>
    </div>

    <div class="flex-1 overflow-y-auto overflow-x-hidden px-6 py-2 custom-scrollbar">

      <div v-if="!searchQuery && sessionList.length > 0" class="flex items-center justify-between mb-3 px-1 opacity-50">
        <span class="text-[10px] uppercase tracking-widest font-bold" :style="{ color: 'var(--color-text)' }">Recent</span>
        <span class="text-[10px] font-mono" :style="{ color: 'var(--color-text)' }">{{ sessionList.length }} saved</span>
      </div>

      <div v-if="sessionList.length === 0" class="flex flex-col items-center justify-center h-[300px] animate-fade-in">
        <div class="p-4 rounded-full bg-white/5 mb-3 border border-white/5">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" :style="{ color: 'var(--color-text)', opacity: 0.5 }">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>
        <p class="text-sm font-medium opacity-60" :style="{ color: 'var(--color-text)' }">No history yet</p>
      </div>

      <div v-else-if="filteredSessions.length === 0" class="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
        <p class="text-sm font-medium opacity-60" :style="{ color: 'var(--color-text)' }">No matching chats found</p>
        <button @click="searchQuery = ''" class="mt-2 text-xs hover:underline text-[var(--color-primary)]">Clear search</button>
      </div>

      <TransitionGroup name="list" tag="div" class="flex flex-col gap-2 pb-4">
        <div
            v-for="(session, index) in filteredSessions"
            :key="session.id"
            class="group relative flex items-center gap-3 p-3.5 rounded-xl cursor-pointer border transition-all duration-300 hover:shadow-lg active:scale-[0.98]"
            :class="{ 'z-10': true }"
            :style="{
              animationDelay: `${index * 50}ms`,
              backgroundColor: 'rgba(255,255,255,0.02)',
              borderColor: 'rgba(255,255,255,0.05)',
            }"
            @click="$emit('select', session.id)"
        >
          <div class="absolute inset-0 rounded-xl bg-gradient-to-r from-white/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

          <div class="flex-1 min-w-0 flex flex-col gap-0.5 relative z-10">
            <h4
                class="font-medium text-[13px] truncate transition-colors group-hover:text-[var(--color-primary)]"
                :style="{ color: 'var(--color-text)' }"
            >
              {{ session.title || 'Untitled Session' }}
            </h4>

            <div class="flex items-center gap-2">
               <span class="text-[11px] font-medium opacity-40 flex items-center gap-1" :style="{ color: 'var(--color-text)' }">
                  {{ getRelativeTime(session.lastUpdated) }}
               </span>
            </div>
          </div>

          <button
              @click.stop="deleteSession(session.id)"
              class="relative z-20 p-2 rounded-full opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300 hover:bg-red-500/10 text-red-400/50 hover:text-red-400"
              title="Delete chat"
          >
            <svg style="color: indianred" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><!-- Icon by Lucide Contributors --><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
@import '../assets/css/style.css';
@unocss-placeholder

.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.1); }

.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-10px) scale(0.98);
}
.list-leave-active {
  position: absolute;
  width: 100%;
  z-index: 0;
}
</style>
<script setup lang="ts">
import { useAnswerLine } from "../composables/useAnswerLine.ts";

defineEmits(['select'])
const { sessionList, deleteSession } = useAnswerLine()

const formatDate = (ts: number) => {
  const date = new Date(ts);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 1) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays <= 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
</script>

<template>
  <div class="flex-1 overflow-y-auto px-1 py-2 custom-scrollbar">

    <div v-if="sessionList.length === 0" class="flex flex-col items-center justify-center h-64 text-center opacity-40 animate-fade-in">
      <div class="p-4 rounded-full bg-white/5 mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" :style="{ color: 'var(--color-text)' }">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
      </div>
      <p class="text-sm font-medium" :style="{ color: 'var(--color-text)' }">No history yet</p>
      <p class="text-xs mt-1" :style="{ color: 'var(--color-text)' }">Start a conversation to save it here.</p>
    </div>

    <TransitionGroup name="list" tag="div" class="space-y-1">
      <div
          v-for="(session, index) in sessionList"
          :key="session.id"
          class="group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:bg-white/[0.06] border border-transparent hover:border-white/[0.05]"
          :style="{ animationDelay: `${index * 50}ms` }"
          @click="$emit('select', session.id)"
      >
        <div class="p-2 rounded-lg bg-white/[0.03] group-hover:bg-[var(--color-primary)]/20 transition-colors duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
               class="opacity-60 group-hover:opacity-100 transition-opacity"
               :style="{ color: 'var(--color-text)' }">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>

        <div class="flex-1 min-w-0 flex flex-col gap-0.5">
          <h4
              class="font-medium text-[13px] truncate transition-colors group-hover:text-white"
              :style="{ color: 'color-mix(in srgb, var(--color-text) 90%, transparent)' }"
          >
            {{ session.title || 'Untitled Chat' }}
          </h4>
          <span class="text-[11px] opacity-40 font-medium" :style="{ color: 'var(--color-text)' }">
            {{ formatDate(session.lastUpdated) }}
          </span>
        </div>

        <div class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ease-out pl-4 bg-gradient-to-l from-[var(--color-background)] to-transparent">
          <button
              @click.stop="deleteSession(session.id)"
              class="p-2 rounded-full hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
              title="Delete chat"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
@import '../assets/css/style.css';
@unocss-placeholder
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* List Transitions */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>


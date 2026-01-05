<!-- components/Shared/AnswerLine/History.vue -->
<script setup lang="ts">
import {useAnswerLine} from "../composables/useAnswerLine.ts";

const emit = defineEmits(['select'])
const {sessionList, deleteSession} = useAnswerLine()

const formatDate = (ts: number) => {
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <div class="flex-1 overflow-y-auto p-2 space-y-2">
    <div v-if="sessionList.length === 0" class="text-center mt-10 opacity-50 text-sm p-4 " style="color: var(--color-text)">
      No previous conversations found.
    </div>

    <div
        v-for="(session, index) in sessionList"
        :key="session.id"
    >
      <div
          class="group relative rounded-xl p-3 cursor-pointer transition-all hover:bg-black/5 border border-transparent hover:border-black/5"
          @click="$emit('select', session.id)"
      >
        <div class="pr-6">
          <h4
              class="font-medium text-sm truncate"
              :style="{ color: '#ffffff' }"
          >
            {{ session.title || 'Untitled Chat' }}
          </h4>
          <p class="text-xs opacity-80 mt-1 truncate " style="color:var(--color-text);">
            {{ formatDate(session.lastUpdated) }} • {{ session.messages.length }} messages
          </p>
        </div>

        <!-- Delete Button (Visible on Hover) -->
        <button
            @click.stop="deleteSession(session.id)"
            class=" absolute right-2 top-1/4 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 rounded-full hover:bg-red-100 text-red-500 transition-all"
            title="Delete chat"
        >
          <svg style="color: red" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>

      <!-- White Divider -->
      <div
          v-if="index < sessionList.length - 1"
          class="h-px bg-white/20 my-2"
      ></div>
    </div>
  </div>
</template>

<style>
@import '../assets/css/style.css';
@unocss-placeholder
</style>
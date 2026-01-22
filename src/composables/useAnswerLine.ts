import {ref, computed,} from 'vue'
import {useStorage} from '@vueuse/core'



import type {
    Message,
    Session,
    ChatResponse,
    ScopeState,
    UseAnswerLineReturn, WidgetConfig,
} from '../types/embed.types.ts';
import {widget_config} from "../store/store.ts";

// --- CONFIG ---
const API_BASE_URL = import.meta.env.PROD ? import.meta.env.VITE_SERVER_URL : 'http://127.0.0.1:8000'

// --- LOGGER ---
const TAG = '[AnswerLine]'
const logger = {
    info: (msg: string, data?: never) => console.log(`%c${TAG} ℹ️ ${msg}`, 'color: #3b82f6', data || ''),
    error: (msg: string, err?: never) => console.error(`%c${TAG} ❌ ${msg}`, 'color: #ef4444', err || '')
}

// --- SCOPE MANAGEMENT ---
// A registry to hold the persistent state refs for each visited scope
const stateRegistry = new Map<string, ScopeState>()

/**
 * Returns the state refs for a specific scope ID.
 * Creates them if they don't exist yet.
 */
const getScopedState = (scopeId: string): ScopeState => {
    if (!stateRegistry.has(scopeId)) {
        logger.info(`Initializing storage for scope: ${scopeId}`)
        stateRegistry.set(scopeId, {
            // Unique LocalStorage keys per scope
            userId: useStorage<string | null>(`answerline-user-${scopeId}`, null),
            sessions: useStorage<Record<string, Session>>(`answerline-sess-${scopeId}`, {}),
            activeSessionId: useStorage<string | null>(`answerline-active-${scopeId}`, null)
        })
    }
    return stateRegistry.get(scopeId)!
}

// Global Runtime State (Shared across all scopes)
const isLoading = ref(false)
const serverStatus = ref<'online' | 'offline' | 'checking'>('checking')
const tempMessages = ref<Message[]>([]) // Draft messages before session creation

export const useAnswerLine = (): UseAnswerLineReturn => {

    const getCurrentPath = () => window.history.state?.current || window.location.pathname
    const route = {path: getCurrentPath()}
    // 1. Determine Scope from URL
    const currentScope = computed(() => {
        const path = route.path


        if (path === '/' || path === '') return 'root'

        const segments = path.split('/').filter(Boolean)

        // If it follows pattern /x/y, use x-y as scope
        if (segments.length >= 2) {
            return `${segments[0]}-${segments[1]}`
        }

        // Otherwise just use the first segment
        return segments[0] || 'root'
    })

    // 2. Computed Proxies
    // These automatically switch to the correct underlying storage when route changes

    const userId = computed({
        get: () => getScopedState(currentScope.value).userId.value,
        set: (v) => getScopedState(currentScope.value).userId.value = v
    })

    const sessions = computed(() => getScopedState(currentScope.value).sessions.value)

    const activeSessionId = computed({
        get: () => getScopedState(currentScope.value).activeSessionId.value,
        set: (v) => getScopedState(currentScope.value).activeSessionId.value = v
    })

    // 3. Derived Data

    const currentMessages = computed(() => {
        const activeId = activeSessionId.value
        if (activeId && sessions.value[activeId]) {
            return sessions.value[activeId].messages
        }
        return tempMessages.value
    })

    const sessionList = computed(() => {
        return Object.values(sessions.value).sort((a, b) => b.lastUpdated - a.lastUpdated)
    })



    // --- ACTIONS ---

    const checkServerStatus = async (): Promise<void> => {
        if (serverStatus.value === 'online') return

        for (let attempt = 1; attempt <= 5; attempt++) {
            try {
                const controller = new AbortController()
                setTimeout(() => controller.abort(), 5000)
                const res = await fetch(`${API_BASE_URL}/`, {signal: controller.signal})
                if (res.ok) {
                    serverStatus.value = 'online'
                    return
                }
            } catch (e) {
                console.error(`Failed to check server status (attempt ${attempt}/5)`, e)
            }

            if (attempt < 5) {
                await new Promise(resolve => setTimeout(resolve, 2000))
            }
        }

        serverStatus.value = 'offline'
    }

    const startNewSession = (): void => {
        activeSessionId.value = null
        tempMessages.value = []
        logger.info(`Started new session draft in scope: ${currentScope.value}`)
    }

    const loadSession = (id: string): void => {
        if (sessions.value[id]) {
            activeSessionId.value = id
            tempMessages.value = []
        }
    }

    const deleteSession = (id: string): void => {
        // Need to modify the scoped storage directly
        const scopedSessions = getScopedState(currentScope.value).sessions
        const newSessions = {...scopedSessions.value}

        if (newSessions[id]) {
            delete newSessions[id]
            scopedSessions.value = newSessions // Trigger reactivity
            if (activeSessionId.value === id) {
                startNewSession()
            }
        }
    }

    const prettifyAnswer = (answer: string): string => {
        return answer
            .replace(/<a /gi, "<a style='color: var(--color-primary); font-weight: 600;' ")
            .replace(/<ul>/gi, '<br><br><ul>')
            .replace(/<\/ul>(?=[\s\S]+)/gi, '</ul><br>');
    }

    const sendMessage = async (text: string): Promise<void> => {
        if (!text.trim()) return

        // Optimistic Update
        const newMessage: Message = {
            role: 'user',
            content: text,
            timestamp: Date.now()
        }


        if (activeSessionId.value) {
            const scopedSessions = getScopedState(currentScope.value).sessions
            const currentSession = scopedSessions.value[activeSessionId.value]
            if (currentSession?.messages) {
                currentSession.messages.push(newMessage)
            }
        } else {
            tempMessages.value.push(newMessage)
        }

        isLoading.value = true

        try {
            const payload = {
                user_id: userId.value,
                session_id: activeSessionId.value,
                client_id: widget_config.tokenId,
                question: text,
            }

            const res = await fetch(`${API_BASE_URL}/v1/web/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            if (!res.ok) throw new Error(`HTTP ${res.status}`)

            const data: ChatResponse = await res.json()
            const state = getScopedState(currentScope.value)

            // Handle New Session Creation
            if (!activeSessionId.value && data.session_id) {
                const newSessionId = data.session_id

                const newSessionObj: Session = {
                    id: newSessionId,
                    title: text.slice(0, 30) + (text.length > 30 ? '...' : ''),
                    lastUpdated: Date.now(),
                    messages: [...tempMessages.value]
                }

                state.sessions.value = {
                    ...state.sessions.value,
                    [newSessionId]: newSessionObj
                }

                state.activeSessionId.value = newSessionId
                tempMessages.value = []
            }

            // Update User ID
            if (data.user_id) state.userId.value = data.user_id

            console.log(data)

            // 🔹 Parse answer JSON string
            let parsedAnswer: {
                answer: string
                next_questions?: string[]
            }

            try {
                parsedAnswer = data.answer
            } catch (err) {
                console.error('Failed to parse answer JSON', err)
                parsedAnswer = {
                    answer: data.answer as unknown as string
                }
            }

            if(parsedAnswer.answer) parsedAnswer.answer = prettifyAnswer(parsedAnswer.answer)

            // Handle Response
            const botMsg: Message = {
                role: 'assistant',
                content: parsedAnswer.answer,
                next_questions: parsedAnswer.next_questions ?? [],
                timestamp: Date.now()
            }

            console.log(botMsg)

            const currentActiveSession =
                state.sessions.value[state.activeSessionId.value ?? '']

            if (state.activeSessionId.value && currentActiveSession?.messages) {
                currentActiveSession.messages.push(botMsg)
                currentActiveSession.lastUpdated = Date.now()
            }

        } catch (e: unknown) {
            logger.error('Send failed', e as never)

            const errorMsg: Message = {
                role: 'assistant',
                content: "I'm having trouble connecting to the server.",
                timestamp: Date.now(),
                isError: true
            }

            if (activeSessionId.value) {
                const state = getScopedState(currentScope.value)
                const currentSession = state.sessions.value[activeSessionId.value]
                if (currentSession?.messages) {
                    currentSession.messages.push(errorMsg)
                }
            } else {
                tempMessages.value.push(errorMsg)
            }
        } finally {
            isLoading.value = false
        }
    }


    const  getWidgetConfig = async (): Promise<boolean> => {

        if (!widget_config.tokenId) {
            throw new Error('Client ID is required to fetch configuration.');
        }
        const clientId = widget_config.tokenId

        const MAX_RETRIES = 5;

        let lastError;

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                let url = `https://answerline.in/api/getConf?client_id=${clientId}`

                if (import.meta.env.MODE === 'development') {
                    url = `http://localhost:3000/api/getConf?client_id=${clientId}`
                }

                const response = await fetch(url, {
                    method: 'GET'
                });

                const response_data : WidgetConfig = await response.json();

                widget_config.ui = response_data.ui
                widget_config.theme = response_data.theme

                return true;

            } catch (error) {
                lastError = error;
                console.warn(`Attempt ${attempt}/${MAX_RETRIES} failed for client ${clientId}.`);

                if (attempt === MAX_RETRIES) break;

            }
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        // If all retries failed, throw the last error encountered
        console.error(`Failed to load config for ${clientId} after ${MAX_RETRIES} attempts.`);
        throw lastError;
    }



    return {
        userId,
        activeSessionId,
        currentMessages,
        sessionList,
        isLoading,
        serverStatus,
        getWidgetConfig,
        currentScope, // Exposed for debugging if needed
        checkServerStatus,
        sendMessage,
        startNewSession,
        loadSession,
        deleteSession
    }
}
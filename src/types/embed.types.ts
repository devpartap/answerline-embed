
import type {ComputedRef, Ref} from "vue";

export interface Message {
    role: 'user' | 'assistant'
    content: string,
    next_questions?:string[]
    timestamp: number
    isError?: boolean
}

export interface Session {
    id: string
    title: string
    lastUpdated: number
    messages: Message[]
}

export interface ChatResponse {
    answer: {
        answer: string
        next_questions:string[]
    }
    session_id: string
    user_id: string
}

export interface ScopeState {
    userId: Ref<string | null>
    sessions: Ref<Record<string, Session>>
    activeSessionId: Ref<string | null>
}

export interface WidgetConfig {
    ui:{
        appName:string,
        avatars?:string[],
        titleText?:string,
        titleTextEmo?:string,
        displayQuestions?:{label:string,message:string}[],
    },
    theme:{
        primary:string,
        surface:string,
        background:string,
        text:string,
        text_dark:string,
        font:string
    }
}

// Return type for the composable
export interface UseAnswerLineReturn {
    userId: ComputedRef<string | null>
    activeSessionId: ComputedRef<string | null>
    currentMessages: ComputedRef<Message[]>
    sessionList: ComputedRef<Session[]>
    getWidgetInfo: (idToken: string) => Promise<WidgetConfig | null>
    isLoading: Ref<boolean>
    serverStatus: Ref<'online' | 'offline' | 'checking'>
    currentScope: ComputedRef<string>
    checkServerStatus: () => Promise<void>
    sendMessage: (text: string) => Promise<void>
    startNewSession: () => void
    loadSession: (id: string) => void
    deleteSession: (id: string) => void
}
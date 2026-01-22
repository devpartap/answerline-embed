import { reactive } from 'vue';
import type {ThemeConfig, UIConfig} from "../types/firestore.types.ts";


export const widget_config = reactive<{
    tokenId?: string,
    ui?: UIConfig,
    theme?: ThemeConfig
}>({})
import { reactive } from 'vue';
import type {WidgetConfig, WidgetTheme} from "../types/embed.types.ts";

export const widget_config = reactive<{
    tokenId?: string,
    ui?: WidgetConfig,
    theme?: WidgetTheme
}>({})
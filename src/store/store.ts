import { reactive } from 'vue';
import type { WidgetTheme, WidgetUi} from "../types/embed.types.ts";

export const widget_config = reactive<{
    tokenId?: string,
    ui?: WidgetUi,
    theme?: WidgetTheme
}>({})
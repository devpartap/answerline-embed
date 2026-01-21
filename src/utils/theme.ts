import type {ThemeConfig} from "../types/firestore.types.ts";

const DEFAULT_THEME: ThemeConfig = {
    primary: '#cccccc',
    surface: '#0B132B',
    background: '#0B132B',
    text: '#ffffff',
    text_dark: '#000000',
    font: 'sans-serif' // Fallback font since none was provided in prompt
};


export const applyTheme = (
    config: Partial<ThemeConfig> = {},
    targetElement: HTMLElement = document.documentElement
): void => {
    // Merge incoming config with defaults
    const theme = { ...DEFAULT_THEME, ...config };

    // Apply styles to the specific target element (the host)
    targetElement.style.setProperty('--color-primary', theme.primary);
    targetElement.style.setProperty('--color-surface', theme.surface);
    targetElement.style.setProperty('--color-background', theme.background);
    targetElement.style.setProperty('--color-text', theme.text);
    targetElement.style.setProperty('--color-text-dark', theme.text_dark);
    targetElement.style.setProperty('--font', theme.font);
};
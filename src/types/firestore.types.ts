
export interface DisplayQuestion {
    label: string;
    message: string;
}

export interface UIConfig {
    appName?: string;
    avatars?: string[];
    titleText?: string;
    titleTextEmo?: string;
    displayQuestions?: DisplayQuestion[];
}

export interface ThemeConfig {
    primary: string;
    surface: string;
    background: string;
    text: string;
    text_dark: string;
    font: string;
}

export interface WidgetConfig {
    ui: UIConfig;
    theme: ThemeConfig;
}
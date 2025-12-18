export type ThemeMode = 'light' | 'dark';

const primary = '#E94E77';

export function getTheme(mode: ThemeMode) {
    const isDark = mode === 'dark';

    return {
        mode,
        colors: {
            primary,
            background: isDark ? '#0F1115' : '#FFFFFF',
            surface: isDark ? '#161A22' : '#F7F7FA',
            surface2: isDark ? '#1C2230' : '#FFFFFF',
            text: isDark ? '#FFFFFF' : '#121418',
            text2: isDark ? 'rgba(255,255,255,0.75)' : '#7A7F8C',
            border: isDark ? 'rgba(255,255,255,0.08)' : '#ECECF3',
            danger: '#FF3B30',

            // “proto helpers”
            chipBg: isDark ? '#232A3A' : '#F1F2F7',
            tabBg: isDark ? '#141824' : '#FFFFFF',
            shadow: '#000000',
        },
        spacing: { xs: 6, s: 10, m: 14, l: 18, xl: 24 },
        radius: { s: 12, m: 16, l: 20, xl: 26, pill: 999 },
    };
}

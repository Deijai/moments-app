import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import React from 'react';
import { Pressable, PressableProps, StyleSheet, Text } from 'react-native';

type Props = PressableProps & {
    title: string;
};

export function ThemedButton({ title, style, ...rest }: Props) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <Pressable
            {...rest}
            style={({ pressed }) => [
                styles.button,
                { backgroundColor: theme.colors.primary, opacity: pressed ? 0.85 : 1 },
                typeof style === 'function' ? style({ pressed }) : style,
            ]}
        >
            <Text style={[styles.text, { color: theme.colors.background }]}>
                {title}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingVertical: 14,
        paddingHorizontal: 18,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        fontSize: 16,
        fontWeight: '700',
    },
});

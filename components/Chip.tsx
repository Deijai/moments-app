import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export function Chip({
    label,
    active,
    onPress,
}: {
    label: string;
    active?: boolean;
    onPress: () => void;
}) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <Pressable
            onPress={onPress}
            style={[
                styles.chip,
                {
                    backgroundColor: active ? theme.colors.primary : theme.colors.chipBg,
                },
            ]}
        >
            <Text style={[styles.text, { color: active ? '#fff' : theme.colors.text2 }]}>
                {label}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
    text: { fontSize: 11, fontWeight: '900' },
});

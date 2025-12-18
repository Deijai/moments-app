import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

export function MasonryCard({
    title,
    coverUrl,
    height,
    onPress,
}: {
    title: string;
    coverUrl: string;
    height: number;
    onPress: () => void;
}) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                {
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface2,
                    opacity: pressed ? 0.94 : 1,
                },
            ]}
        >
            <Image source={{ uri: coverUrl }} style={{ width: '100%', height }} />
            <View style={{ padding: 10 }}>
                <Text style={{ color: theme.colors.text, fontWeight: '900' }} numberOfLines={1}>
                    {title}
                </Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
});

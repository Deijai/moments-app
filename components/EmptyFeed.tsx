import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function EmptyFeed({ onCreate }: { onCreate: () => void }) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <View style={[styles.wrap, { backgroundColor: theme.colors.background }]}>
            <View style={[styles.card, { backgroundColor: theme.colors.surface2, borderColor: theme.colors.border }]}>
                <Ionicons name="camera-outline" size={52} color={theme.colors.text2} />
                <Text style={[styles.title, { color: theme.colors.text }]}>No moments yet</Text>
                <Text style={[styles.sub, { color: theme.colors.text2 }]}>
                    Your album is waiting for its first memory.
                </Text>

                <View style={styles.dots} />

                <Pressable
                    onPress={onCreate}
                    style={({ pressed }) => [
                        styles.create,
                        { backgroundColor: theme.colors.primary, opacity: pressed ? 0.92 : 1 },
                    ]}
                >
                    <Ionicons name="add" size={18} color="#fff" />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { paddingTop: 28, paddingBottom: 100 },
    card: {
        borderWidth: 1,
        borderRadius: 22,
        padding: 18,
        alignItems: 'center',
    },
    title: { marginTop: 12, fontSize: 16, fontWeight: '900' },
    sub: { marginTop: 8, fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 18 },
    dots: { marginTop: 14, width: 90, height: 90, borderRadius: 45, borderWidth: 2, borderColor: 'rgba(233,78,119,0.15)', borderStyle: 'dashed' },
    create: { marginTop: 14, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});

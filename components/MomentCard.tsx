import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
    title: string;
    subtitle: string;
    coverUrl: string;
    onPress: () => void;
};

export function MomentCard({ title, subtitle, coverUrl, onPress }: Props) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                {
                    backgroundColor: theme.colors.surface2,
                    borderColor: theme.colors.border,
                    opacity: pressed ? 0.94 : 1,
                },
            ]}
        >
            <Image source={{ uri: coverUrl }} style={styles.img} />
            <View style={styles.overlayTop}>
                <View style={[styles.tag, { backgroundColor: theme.colors.primary }]}>
                    <Text style={styles.tagText}>TRIP</Text>
                </View>
            </View>

            <View style={styles.overlayBottom}>
                <Text style={styles.title} numberOfLines={2}>{title}</Text>
                <Text style={styles.sub} numberOfLines={1}>{subtitle}</Text>
            </View>

            <Pressable style={[styles.fab, { backgroundColor: theme.colors.primary }]}>
                <Ionicons name="add" size={18} color="#fff" />
            </Pressable>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        borderRadius: 22,
        overflow: 'hidden',
        height: 320,
    },
    img: { width: '100%', height: '100%' },

    overlayTop: { position: 'absolute', left: 14, top: 14 },
    tag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
    tagText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },

    overlayBottom: { position: 'absolute', left: 14, right: 14, bottom: 18 },
    title: { color: '#fff', fontSize: 20, fontWeight: '900' },
    sub: { marginTop: 6, color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '800' },

    fab: {
        position: 'absolute',
        right: 14,
        bottom: 14,
        width: 42,
        height: 42,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

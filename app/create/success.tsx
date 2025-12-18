import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

export default function Success() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();

    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.polaroidWrap}>
                <View style={[styles.polaroid, { backgroundColor: theme.colors.surface2, borderColor: theme.colors.border }]}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1520975958225-1cdbf8d07a08?auto=format&fit=crop&w=1200&q=80' }}
                        style={styles.polaroidImg}
                    />
                    <View style={styles.whiteBottom} />
                </View>

                <View style={styles.check}>
                    <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={16} color="#fff" />
                    </View>
                </View>
            </View>

            <Text style={[styles.title, { color: theme.colors.text }]}>Moment Captured!</Text>
            <Text style={[styles.sub, { color: theme.colors.text2 }]}>
                Your memory has been developed and safely{'\n'}stored in your album.
            </Text>

            <Pressable
                onPress={() => {
                    if (id) router.replace(`/moment/${id}`);
                    else router.replace('/(tabs)/feed');
                }}
                style={({ pressed }) => [
                    styles.primary,
                    { backgroundColor: theme.colors.primary, opacity: pressed ? 0.92 : 1 },
                ]}
            >
                <Text style={{ color: '#fff', fontWeight: '900' }}>View Now →</Text>
            </Pressable>

            <Pressable onPress={() => router.replace('/create/select-media')} style={{ marginTop: 10 }}>
                <Text style={{ color: theme.colors.text2, fontWeight: '900', textAlign: 'center' }}>
                    Back to Camera
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },

    polaroidWrap: { marginBottom: 18 },
    polaroid: {
        width: 210,
        height: 240,
        borderRadius: 18,
        borderWidth: 1,
        padding: 12,
        transform: [{ rotate: '-8deg' }],
    },
    polaroidImg: { width: '100%', height: 170, borderRadius: 14 },
    whiteBottom: { height: 40 },

    check: { position: 'absolute', bottom: -6, right: 16 },
    checkCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#27C266', alignItems: 'center', justifyContent: 'center' },

    title: { fontSize: 18, fontWeight: '900' },
    sub: { marginTop: 10, fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 18 },

    primary: { marginTop: 18, width: '100%', height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});

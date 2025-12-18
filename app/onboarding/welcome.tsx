import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';

export default function Welcome() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <ImageBackground
                source={{
                    uri: 'https://images.unsplash.com/photo-1520975958225-1cdbf8d07a08?auto=format&fit=crop&w=1600&q=80',
                }}
                style={StyleSheet.absoluteFillObject}
            >
                <LinearGradient
                    colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.78)']}
                    style={StyleSheet.absoluteFillObject}
                />

                <View style={styles.topRow}>
                    <View style={styles.brandRow}>
                        <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />
                        <Text style={styles.brand}>MOMENT</Text>
                    </View>

                    <Pressable onPress={() => router.replace('/auth')}>
                        <Text style={styles.skip}>Skip</Text>
                    </Pressable>
                </View>

                <View style={styles.content}>
                    <View style={[styles.accentLine, { backgroundColor: theme.colors.primary }]} />

                    <Text style={styles.h1}>Capture</Text>
                    <Text style={styles.h1}>Life&apos;s</Text>
                    <Text style={[styles.h1, { color: theme.colors.primary }]}>Narrative</Text>

                    <Text style={styles.p}>
                        Every second holds a story{'\n'}
                        waiting to be told. Frame your{'\n'}
                        memories and keep them{'\n'}
                        forever.
                    </Text>

                    <Pressable
                        onPress={() => router.push('/auth')}
                        style={({ pressed }) => [
                            styles.cta,
                            { backgroundColor: theme.colors.primary, opacity: pressed ? 0.92 : 1 },
                        ]}
                    >
                        <Text style={styles.ctaText}>Get Started</Text>
                        <View style={styles.ctaIcon}>
                            <Text style={{ color: theme.colors.primary, fontWeight: '900' }}>→</Text>
                        </View>
                    </Pressable>

                    <View style={styles.bottomRow}>
                        <Text style={styles.small}>Already a member?</Text>
                        <Pressable onPress={() => router.push('/auth')}>
                            <Text style={[styles.small, { color: '#fff', fontWeight: '900' }]}> Log In</Text>
                        </Pressable>
                    </View>
                </View>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    topRow: {
        marginTop: 56,
        paddingHorizontal: 22,
        flexDirection: 'row',
        alignItems: 'center',
    },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    brand: { color: 'rgba(255,255,255,0.9)', fontWeight: '900', letterSpacing: 2, fontSize: 11 },
    skip: { marginLeft: 'auto', color: 'rgba(255,255,255,0.9)', fontWeight: '800' },

    content: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22, paddingBottom: 40 },
    accentLine: { width: 42, height: 4, borderRadius: 4, marginBottom: 14 },

    h1: { color: '#fff', fontSize: 42, fontWeight: '900', lineHeight: 44 },
    p: { marginTop: 14, color: 'rgba(255,255,255,0.85)', fontWeight: '700', lineHeight: 18, fontSize: 12 },

    cta: {
        marginTop: 22,
        height: 52,
        borderRadius: 16,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    ctaText: { color: '#fff', fontWeight: '900', fontSize: 14 },
    ctaIcon: {
        marginLeft: 'auto',
        width: 34,
        height: 34,
        borderRadius: 12,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },

    bottomRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
    small: { color: 'rgba(255,255,255,0.75)', fontWeight: '700', fontSize: 11 },
});

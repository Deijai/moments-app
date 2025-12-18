import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { updateUser } from '@/lib/userService';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useUserStore } from '@/stores/userStore';
import { getTheme } from '@/theme/theme';

function Row({
    icon,
    title,
    right,
    onPress,
}: {
    icon: string;
    title: string;
    right?: React.ReactNode;
    onPress?: () => void;
}) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.row,
                {
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface2,
                    opacity: pressed ? 0.94 : 1,
                },
            ]}
        >
            <View style={[styles.rowIcon, { backgroundColor: theme.colors.surface }]}>
                <Ionicons name={icon as any} size={16} color={theme.colors.primary} />
            </View>

            <Text style={{ color: theme.colors.text, fontWeight: '900', flex: 1, fontSize: 12 }}>
                {title}
            </Text>

            {right ?? <Ionicons name="chevron-forward" size={16} color={theme.colors.text2} />}
        </Pressable>
    );
}

export default function Settings() {
    const router = useRouter();
    const { mode, toggle } = useThemeStore();
    const theme = getTheme(mode);

    const { user, logout } = useAuthStore();
    const { me, refreshMe } = useUserStore();

    const [isPrivate, setIsPrivate] = useState(true);

    useEffect(() => {
        if (!user?.uid) return;
        refreshMe(user.uid);
    }, [user?.uid, refreshMe]);

    useEffect(() => {
        if (!me) return;
        setIsPrivate(me.isPrivate ?? true);
    }, [me]);

    async function onTogglePrivate(v: boolean) {
        setIsPrivate(v);
        if (!user?.uid) return;
        await updateUser(user.uid, { isPrivate: v });
        await refreshMe(user.uid);
    }

    async function onToggleTheme() {
        toggle();
        if (!user?.uid) return;
        const next = mode === 'dark' ? 'light' : 'dark';
        await updateUser(user.uid, { theme: next });
        await refreshMe(user.uid);
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.top}>
                <Pressable onPress={() => router.back()} style={styles.back}>
                    <Ionicons name="chevron-back" size={18} color={theme.colors.text} />
                </Pressable>
                <Text style={{ color: theme.colors.text, fontWeight: '900' }}>Settings</Text>
                <View style={{ width: 34 }} />
            </View>

            <View style={styles.profile}>
                <View style={[styles.avatarRing, { borderColor: theme.colors.primary }]}>
                    <Image
                        source={{ uri: user?.photoURL ?? 'https://i.pravatar.cc/240?img=5' }}
                        style={styles.avatar}
                    />
                    <View style={[styles.plus, { backgroundColor: theme.colors.primary }]}>
                        <Text style={{ color: '#fff', fontWeight: '900' }}>+</Text>
                    </View>
                </View>

                <Text style={{ color: theme.colors.text, fontWeight: '900', marginTop: 10 }}>
                    {user?.displayName ?? 'Sarah Jenkins'}
                </Text>
                <Text style={{ color: theme.colors.text2, fontWeight: '800', marginTop: 4, fontSize: 11 }}>
                    @{(user?.displayName || 'sarah_moments')
                        .toString()
                        .replace(/\s+/g, '')
                        .toLowerCase()}
                </Text>

                <Pressable
                    style={({ pressed }) => [
                        styles.edit,
                        { backgroundColor: theme.colors.chipBg, opacity: pressed ? 0.92 : 1 },
                    ]}
                >
                    <Text style={{ color: theme.colors.primary, fontWeight: '900', fontSize: 11 }}>
                        Edit Profile
                    </Text>
                </Pressable>
            </View>

            <Text style={[styles.section, { color: theme.colors.text2 }]}>PRIVACY & SECURITY</Text>

            <View style={{ paddingHorizontal: 14, gap: 10 }}>
                <View style={[styles.row, { backgroundColor: theme.colors.surface2, borderColor: theme.colors.border }]}>
                    <View style={[styles.rowIcon, { backgroundColor: theme.colors.surface }]}>
                        <Ionicons name="lock-closed-outline" size={16} color={theme.colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 12 }}>
                            Private Account
                        </Text>
                        <Text style={{ color: theme.colors.text2, fontWeight: '800', fontSize: 10, marginTop: 4 }}>
                            Only followers can see your moments
                        </Text>
                    </View>
                    <Switch value={isPrivate} onValueChange={onTogglePrivate} />
                </View>

                <Row
                    icon="ban-outline"
                    title="Blocked Users"
                    right={
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ color: theme.colors.text2, fontWeight: '900', fontSize: 11 }}>12</Text>
                            <Ionicons name="chevron-forward" size={16} color={theme.colors.text2} />
                        </View>
                    }
                />
                <Row
                    icon="pulse-outline"
                    title="Activity Status"
                    right={
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ color: theme.colors.text2, fontWeight: '900', fontSize: 11 }}>On</Text>
                            <Ionicons name="chevron-forward" size={16} color={theme.colors.text2} />
                        </View>
                    }
                />
            </View>

            <Text style={[styles.section, { color: theme.colors.text2, marginTop: 16 }]}>NOTIFICATIONS</Text>

            <View style={{ paddingHorizontal: 14, gap: 10 }}>
                <Row icon="notifications-outline" title="Push Notifications" />
                <Row
                    icon="mail-outline"
                    title="Email Notifications"
                    right={
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ color: theme.colors.text2, fontWeight: '900', fontSize: 11 }}>Digest</Text>
                            <Ionicons name="chevron-forward" size={16} color={theme.colors.text2} />
                        </View>
                    }
                />
            </View>

            <View style={{ paddingHorizontal: 14, marginTop: 18, gap: 10 }}>
                <Pressable
                    onPress={onToggleTheme}
                    style={({ pressed }) => [
                        styles.action,
                        { backgroundColor: theme.colors.surface2, borderColor: theme.colors.border, opacity: pressed ? 0.94 : 1 },
                    ]}
                >
                    <Ionicons name="moon-outline" size={16} color={theme.colors.primary} />
                    <Text style={{ color: theme.colors.text, fontWeight: '900' }}>
                        Toggle Theme ({mode})
                    </Text>
                </Pressable>

                <Pressable
                    onPress={logout}
                    style={({ pressed }) => [
                        styles.action,
                        { backgroundColor: theme.colors.surface2, borderColor: theme.colors.border, opacity: pressed ? 0.94 : 1 },
                    ]}
                >
                    <Ionicons name="log-out-outline" size={16} color={theme.colors.primary} />
                    <Text style={{ color: theme.colors.text, fontWeight: '900' }}>Log out</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    top: {
        paddingTop: 14,
        paddingHorizontal: 14,
        paddingBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    back: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },

    profile: { alignItems: 'center', paddingBottom: 10 },
    avatarRing: { width: 84, height: 84, borderRadius: 30, borderWidth: 2, padding: 3 },
    avatar: { width: '100%', height: '100%', borderRadius: 26 },
    plus: {
        position: 'absolute',
        right: -2,
        bottom: -2,
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },

    edit: {
        marginTop: 10,
        height: 30,
        paddingHorizontal: 14,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },

    section: {
        paddingHorizontal: 14,
        marginTop: 10,
        marginBottom: 10,
        fontWeight: '900',
        fontSize: 10,
        letterSpacing: 1,
    },

    row: {
        borderWidth: 1,
        borderRadius: 18,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    rowIcon: {
        width: 34,
        height: 34,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    action: {
        borderWidth: 1,
        borderRadius: 18,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
});

import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import React, { useEffect } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useActivityStore } from '@/stores/activityStore';
import { useAuthStore } from '@/stores/authStore';

function timeAgo(ts: number) {
    const diff = Date.now() - ts;
    const s = Math.max(0, Math.floor(diff / 1000));
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
}

export default function Activity() {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { user } = useAuthStore();
    const { items, isLoading, fetch, markAllRead } = useActivityStore();

    useEffect(() => {
        if (!user) return;
        fetch(user.uid);
    }, [user, fetch]);

    const data = items.map((a) => {
        const msg =
            a.type === 'like'
                ? 'liked your moment.'
                : a.type === 'follow'
                    ? 'started following you.'
                    : a.type === 'comment'
                        ? `commented: “${a.text ?? ''}”`
                        : '';

        return {
            id: a.id,
            type: a.type,
            user: a.fromName || a.fromUid,
            msg,
            time: timeAgo(a.createdAt),
        };
    });

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.colors.text }]}>Activity</Text>
                <Pressable onPress={() => user && markAllRead(user.uid)}>
                    <Text style={{ color: theme.colors.primary, fontWeight: '900', fontSize: 11 }}>
                        Mark all read
                    </Text>
                </Pressable>
            </View>

            <Text style={[styles.section, { color: theme.colors.text2 }]}>NEW</Text>

            <FlatList
                data={data}
                keyExtractor={(it) => it.id}
                contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 110 }}
                refreshing={isLoading}
                onRefresh={() => user && fetch(user.uid)}
                renderItem={({ item }) => (
                    <View style={styles.row}>
                        <Image source={{ uri: `https://i.pravatar.cc/120?u=${item.user}` }} style={styles.avatar} />

                        <View style={{ flex: 1 }}>
                            <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 12 }}>
                                {item.user}{' '}
                                <Text style={{ color: theme.colors.text2, fontWeight: '700' }}>
                                    {item.msg}
                                </Text>
                            </Text>
                            <Text style={{ marginTop: 4, color: theme.colors.text2, fontWeight: '800', fontSize: 10 }}>
                                {item.time}
                            </Text>
                        </View>

                        {item.type === 'follow' ? (
                            <Pressable style={[styles.followBtn, { backgroundColor: theme.colors.primary }]}>
                                <Text style={{ color: '#fff', fontWeight: '900', fontSize: 11 }}>Follow</Text>
                            </Pressable>
                        ) : (
                            <View style={[styles.thumb, { backgroundColor: theme.colors.surface }]} />
                        )}
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingTop: 16, paddingHorizontal: 14, paddingBottom: 10, flexDirection: 'row', alignItems: 'center' },
    title: { fontSize: 18, fontWeight: '900' },
    section: { paddingHorizontal: 14, paddingBottom: 8, fontSize: 10, fontWeight: '900', letterSpacing: 1 },

    row: { paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: { width: 40, height: 40, borderRadius: 14 },
    thumb: { width: 40, height: 40, borderRadius: 12 },
    followBtn: { height: 32, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});

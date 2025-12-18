import SegmentedControlBase from '@react-native-segmented-control/segmented-control';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/stores/authStore';
import { useMomentStore } from '@/stores/momentStore';
import { useThemeStore } from '@/stores/themeStore';
import { useUserStore } from '@/stores/userStore';
import { getTheme } from '@/theme/theme';

export default function Profile() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { user } = useAuthStore();
    const { moments } = useMomentStore();
    const { me, refreshMe } = useUserStore();

    const [tab, setTab] = useState(0); // 0 timeline, 1 grid

    useEffect(() => {
        if (user?.uid) refreshMe(user.uid);
    }, [user?.uid, refreshMe]);

    const my = useMemo(() => {
        if (!user) return [];
        return moments.filter((m) => m.userId === user.uid);
    }, [moments, user]);

    const momentsCount = me?.momentsCount ?? my.length;
    const followersCount = me?.followersCount ?? 0;
    const followingCount = me?.followingCount ?? 0;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* top */}
            <View style={styles.topBar}>
                <Pressable onPress={() => router.back()} style={styles.topBtn} />
                <Text style={[styles.handle, { color: theme.colors.text2 }]}>
                    @{(user?.displayName || user?.email || 'elenamoments')
                        .toString()
                        .replace(/\s+/g, '')
                        .toLowerCase()}
                </Text>
                <Pressable style={styles.topBtn} />
            </View>

            {/* avatar + name */}
            <View style={styles.header}>
                <View style={[styles.avatarRing, { borderColor: theme.colors.primary }]}>
                    <Image
                        source={{ uri: user?.photoURL ?? 'https://i.pravatar.cc/240?img=47' }}
                        style={styles.avatar}
                    />
                    <View style={[styles.plus, { backgroundColor: theme.colors.primary }]}>
                        <Text style={{ color: '#fff', fontWeight: '900' }}>+</Text>
                    </View>
                </View>

                <Text style={[styles.name, { color: theme.colors.text }]}>
                    {user?.displayName ?? 'Elena Fisher'}
                </Text>

                <Text style={[styles.bio, { color: theme.colors.text2 }]}>
                    Capturing the little moments that make life big.
                </Text>

                <Text style={[styles.meta, { color: theme.colors.text2 }]}>
                    Travel • Lifestyle • Coffee{'\n'}📍 NYC based
                </Text>

                {/* stats */}
                <View style={styles.stats}>
                    <View style={styles.stat}>
                        <Text style={[styles.statNum, { color: theme.colors.text }]}>
                            {momentsCount}
                        </Text>
                        <Text style={[styles.statLbl, { color: theme.colors.text2 }]}>
                            MOMENTS
                        </Text>
                    </View>
                    <View style={styles.stat}>
                        <Text style={[styles.statNum, { color: theme.colors.text }]}>
                            {followersCount}
                        </Text>
                        <Text style={[styles.statLbl, { color: theme.colors.text2 }]}>
                            FOLLOWERS
                        </Text>
                    </View>
                    <View style={styles.stat}>
                        <Text style={[styles.statNum, { color: theme.colors.text }]}>
                            {followingCount}
                        </Text>
                        <Text style={[styles.statLbl, { color: theme.colors.text2 }]}>
                            FOLLOWING
                        </Text>
                    </View>
                </View>

                {/* buttons */}
                <View style={styles.btnRow}>
                    <Pressable style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}>
                        <Text style={styles.primaryText}>Follow</Text>
                    </Pressable>
                    <Pressable
                        style={[
                            styles.ghostBtn,
                            {
                                backgroundColor: theme.colors.surface2,
                                borderColor: theme.colors.border,
                            },
                        ]}
                    >
                        <Text style={[styles.ghostText, { color: theme.colors.text2 }]}>
                            Message
                        </Text>
                    </Pressable>
                </View>

                <View style={{ marginTop: 12 }}>
                    <SegmentedControlBase
                        values={['Timeline', 'Grid View']}
                        selectedIndex={tab}
                        onChange={(e: { nativeEvent: { selectedSegmentIndex: number } }) =>
                            setTab(e.nativeEvent.selectedSegmentIndex)
                        }
                    />
                </View>
            </View>

            {/* content */}
            {tab === 0 ? (
                <FlatList
                    data={my}
                    keyExtractor={(it) => it.id}
                    contentContainerStyle={{ padding: 14, paddingBottom: 110, gap: 12 }}
                    renderItem={({ item }) => (
                        <Pressable
                            onPress={() => router.push(`/moment/${item.id}`)}
                            style={[
                                styles.timelineCard,
                                { backgroundColor: theme.colors.surface2, borderColor: theme.colors.border },
                            ]}
                        >
                            <Image source={{ uri: item.coverUrl }} style={styles.timelineImg} />
                            <View style={{ flex: 1, padding: 12 }}>
                                <Text style={{ color: theme.colors.text, fontWeight: '900' }}>{item.title}</Text>
                                <Text style={{ color: theme.colors.text2, marginTop: 6, fontWeight: '800', fontSize: 11 }}>
                                    {new Date(item.createdAt).toLocaleDateString()} • {item.mediaCount} photos
                                </Text>
                            </View>
                        </Pressable>
                    )}
                />
            ) : (
                <FlatList
                    data={my}
                    keyExtractor={(it) => it.id}
                    numColumns={3}
                    columnWrapperStyle={{ gap: 8 }}
                    contentContainerStyle={{ padding: 14, paddingBottom: 110, gap: 8 }}
                    renderItem={({ item }) => (
                        <Pressable onPress={() => router.push(`/moment/${item.id}`)} style={{ flex: 1 }}>
                            <Image source={{ uri: item.coverUrl }} style={styles.gridImg} />
                        </Pressable>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    topBar: { paddingTop: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
    topBtn: { width: 34, height: 34 },
    handle: { flex: 1, textAlign: 'center', fontWeight: '900' },

    header: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 8, alignItems: 'center' },

    avatarRing: { width: 84, height: 84, borderRadius: 30, borderWidth: 2, padding: 3 },
    avatar: { width: '100%', height: '100%', borderRadius: 26 },
    plus: { position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },

    name: { marginTop: 10, fontSize: 18, fontWeight: '900' },
    bio: { marginTop: 6, fontSize: 11, fontWeight: '700', textAlign: 'center' },
    meta: { marginTop: 6, fontSize: 10, fontWeight: '700', textAlign: 'center', lineHeight: 14 },

    stats: { marginTop: 14, flexDirection: 'row', gap: 22 },
    stat: { alignItems: 'center' },
    statNum: { fontWeight: '900', fontSize: 16 },
    statLbl: { marginTop: 4, fontWeight: '900', fontSize: 9, letterSpacing: 1 },

    btnRow: { marginTop: 12, flexDirection: 'row', gap: 10 },
    primaryBtn: { width: 130, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    primaryText: { color: '#fff', fontWeight: '900' },
    ghostBtn: { width: 130, height: 38, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    ghostText: { fontWeight: '900' },

    timelineCard: { borderWidth: 1, borderRadius: 18, overflow: 'hidden', flexDirection: 'row' },
    timelineImg: { width: 90, height: 90 },

    gridImg: { width: '100%', aspectRatio: 1, borderRadius: 12 },
});

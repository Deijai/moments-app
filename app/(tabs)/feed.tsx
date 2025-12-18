import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyFeed } from '@/components/EmptyFeed';
import { MomentCard } from '@/components/MomentCard';
import { StoryRow } from '@/components/StoryRow';
import { useAuthStore } from '@/stores/authStore';
import { useMomentStore } from '@/stores/momentStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

export default function Feed() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);
    const { user } = useAuthStore();

    const { moments, isLoading, fetchFeed } = useMomentStore();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchFeed();
    }, [fetchFeed]);

    async function handleRefresh() {
        setRefreshing(true);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        try {
            await fetchFeed();
        } finally {
            setRefreshing(false);
        }
    }

    function handleCreatePress() {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push('/create/select-media');
    }

    function handleNotificationPress() {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push('/(tabs)/activity');
    }

    function handleMomentPress(momentId: string) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push(`/moment/${momentId}`);
    }

    const ListHeaderComponent = () => (
        <>
            {/* Header */}
            <SafeAreaView edges={['top']} style={styles.headerSafe}>
                <View style={styles.header}>
                    <View style={styles.brandRow}>
                        <View
                            style={[
                                styles.brandIcon,
                                { backgroundColor: theme.colors.primary },
                            ]}
                        >
                            <Ionicons name="flash" size={14} color="#fff" />
                        </View>
                        <Text style={[styles.brand, { color: theme.colors.text }]}>
                            Moments
                        </Text>
                    </View>

                    <View style={styles.headerActions}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.headerBtn,
                                {
                                    backgroundColor: theme.colors.surface2,
                                    borderColor: theme.colors.border,
                                    opacity: pressed ? 0.7 : 1,
                                },
                            ]}
                            onPress={handleNotificationPress}
                        >
                            <Ionicons
                                name="notifications-outline"
                                size={20}
                                color={theme.colors.text}
                            />
                            {/* Badge de notificação (opcional) */}
                            {/* <View style={[styles.badge, { backgroundColor: theme.colors.primary }]} /> */}
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.createBtn,
                                {
                                    backgroundColor: theme.colors.primary,
                                    opacity: pressed ? 0.85 : 1,
                                },
                            ]}
                            onPress={handleCreatePress}
                        >
                            <Ionicons name="add" size={24} color="#fff" />
                        </Pressable>
                    </View>
                </View>
            </SafeAreaView>

            {/* Stories */}
            <StoryRow />

            {/* Section Header */}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                    Latest Moments
                </Text>
                <Text style={[styles.sectionCount, { color: theme.colors.text2 }]}>
                    {moments.length} {moments.length === 1 ? 'moment' : 'moments'}
                </Text>
            </View>
        </>
    );

    const ListEmptyComponent = () => {
        if (isLoading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={[styles.loadingText, { color: theme.colors.text2 }]}>
                        Loading moments...
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.emptyWrapper}>
                <EmptyFeed onCreate={handleCreatePress} />
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <FlatList
                data={moments}
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => (
                    <View style={styles.cardWrapper}>
                        <MomentCard
                            title={item.title}
                            subtitle={`${item.mediaCount || 1} photo${item.mediaCount !== 1 ? 's' : ''}`}
                            coverUrl={item.coverUrl}
                            onPress={() => handleMomentPress(item.id)}
                        //likeCount={item.likeCount}
                        //commentCount={item.commentCount}
                        />
                        {/* Divider entre cards */}
                        {index < moments.length - 1 && (
                            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
                        )}
                    </View>
                )}
                ListHeaderComponent={ListHeaderComponent}
                ListEmptyComponent={ListEmptyComponent}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor={theme.colors.primary}
                        colors={[theme.colors.primary]}
                    />
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerSafe: {
        paddingHorizontal: 16,
    },
    header: {
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    brandIcon: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    brand: {
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#fff',
    },
    createBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    sectionCount: {
        fontSize: 14,
        fontWeight: '600',
    },
    listContent: {
        paddingBottom: 100,
    },
    cardWrapper: {
        paddingHorizontal: 16,
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        marginVertical: 16,
        marginHorizontal: 20,
    },
    loadingContainer: {
        paddingVertical: 80,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
    },
    loadingText: {
        fontSize: 15,
        fontWeight: '600',
    },
    emptyWrapper: {
        paddingHorizontal: 16,
    },
});
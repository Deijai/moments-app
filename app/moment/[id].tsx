import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Dimensions, Image, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Extrapolation,
    interpolate,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommentsSheet } from '@/components/CommentsSheet';
import { toggleLike } from '@/lib/likeService';
import { useAuthStore } from '@/stores/authStore';
import { useMomentDetailStore } from '@/stores/momentDetailStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

const { width } = Dimensions.get('window');
const HEADER_H = 360;

export default function MomentTimeline() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();

    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { user } = useAuthStore();
    const { moment, media, load } = useMomentDetailStore();
    const [commentsOpen, setCommentsOpen] = useState(false);
    const [isLiked, setIsLiked] = useState(false);

    useEffect(() => {
        if (id) load(id);
    }, [id, load]);

    const y = useSharedValue(0);
    const likeScale = useSharedValue(1);

    const onScroll = useAnimatedScrollHandler({
        onScroll: (e) => {
            y.value = e.contentOffset.y;
        },
    });

    const headerImgStyle = useAnimatedStyle(() => {
        const scale = interpolate(
            y.value,
            [-100, 0, HEADER_H],
            [1.3, 1.15, 1],
            Extrapolation.CLAMP
        );
        const translateY = interpolate(
            y.value,
            [0, HEADER_H],
            [0, -HEADER_H * 0.5],
            Extrapolation.CLAMP
        );
        const opacity = interpolate(
            y.value,
            [0, HEADER_H * 0.5, HEADER_H * 0.7],
            [1, 0.5, 0],
            Extrapolation.CLAMP
        );
        return {
            transform: [{ translateY }, { scale }],
            opacity,
        };
    });

    const headerContainerStyle = useAnimatedStyle(() => {
        const height = interpolate(
            y.value,
            [0, HEADER_H],
            [HEADER_H, 100],
            Extrapolation.CLAMP
        );
        return { height };
    });

    const topBarStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            y.value,
            [HEADER_H * 0.5, HEADER_H * 0.8],
            [0, 1],
            Extrapolation.CLAMP
        );
        return { opacity };
    });

    const headerTextStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            y.value,
            [0, HEADER_H * 0.3],
            [1, 0],
            Extrapolation.CLAMP
        );
        const translateY = interpolate(
            y.value,
            [0, HEADER_H * 0.3],
            [0, -30],
            Extrapolation.CLAMP
        );
        return {
            opacity,
            transform: [{ translateY }],
        };
    });

    const coverUrl = useMemo(
        () => moment?.coverUrl || media[0]?.url,
        [moment?.coverUrl, media]
    );

    async function onLike() {
        if (!user || !moment?.id) return;

        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setIsLiked(!isLiked);
            likeScale.value = withSpring(1.2, {}, () => {
                likeScale.value = withSpring(1);
            });

            await toggleLike({
                momentId: moment.id,
                momentOwnerUid: moment.userId,
                momentCoverUrl: moment.coverUrl,
                myUid: user.uid,
                myName: user.displayName ?? user.email ?? 'User',
                myPhotoURL: user.photoURL ?? '',
            });

            await load(moment.id);
        } catch (error) {
            console.error('Like error:', error);
            setIsLiked(!isLiked);
        }
    }

    async function onShare() {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        try {
            await Share.share({
                message: `Check out this moment: ${moment?.title}`,
                url: coverUrl,
            });
        } catch (error) {
            console.error('Share error:', error);
        }
    }

    const likeIconStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: likeScale.value }],
        };
    });

    async function handleCloseComments() {
        setCommentsOpen(false);
        if (moment?.id) {
            // Recarrega o momento para atualizar o contador
            await load(moment.id);
        }
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header parallax com imagem */}
            <Animated.View style={[styles.headerContainer, headerContainerStyle]}>
                <Animated.Image
                    source={{ uri: coverUrl }}
                    style={[styles.headerImage, headerImgStyle]}
                    resizeMode="cover"
                />

                {/* Gradient overlay */}
                <Animated.View style={[styles.gradientOverlay, headerImgStyle]} />

                {/* Top bar com blur - aparece ao rolar */}
                <Animated.View style={[styles.topBar, topBarStyle]}>
                    <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFillObject} />
                    <SafeAreaView edges={['top']} style={styles.topBarContent}>
                        <Text
                            style={styles.topBarTitle}
                            numberOfLines={1}
                        >
                            {moment?.title ?? 'Moment'}
                        </Text>
                    </SafeAreaView>
                </Animated.View>

                {/* Botões flutuantes */}
                <SafeAreaView edges={['top']} style={styles.topActions}>
                    <Pressable
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            router.back();
                        }}
                        style={({ pressed }) => [
                            styles.actionBtn,
                            { opacity: pressed ? 0.7 : 1 }
                        ]}
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </Pressable>

                    <View style={styles.rightActions}>
                        <Pressable
                            onPress={onLike}
                            style={({ pressed }) => [
                                styles.actionBtn,
                                { opacity: pressed ? 0.7 : 1 }
                            ]}
                        >
                            <Animated.View style={likeIconStyle}>
                                <Ionicons
                                    name={isLiked ? "heart" : "heart-outline"}
                                    size={24}
                                    color={isLiked ? "#FF6B6B" : "#fff"}
                                />
                            </Animated.View>
                        </Pressable>

                        <Pressable
                            onPress={onShare}
                            style={({ pressed }) => [
                                styles.actionBtn,
                                { opacity: pressed ? 0.7 : 1 }
                            ]}
                        >
                            <Ionicons name="share-outline" size={22} color="#fff" />
                        </Pressable>
                    </View>
                </SafeAreaView>

                {/* Header text com fade - esconde ao rolar */}
                <Animated.View style={[styles.headerTextContainer, headerTextStyle]}>
                    <Text style={styles.headerTitle} numberOfLines={2}>
                        {moment?.title ?? 'Santorini Sunset'}
                    </Text>
                    <View style={styles.headerMeta}>
                        <View style={styles.metaBadge}>
                            <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.9)" />
                            <Text style={styles.metaText}>Oct 24, 2023</Text>
                        </View>
                        <View style={styles.metaBadge}>
                            <Ionicons name="time-outline" size={14} color="rgba(255,255,255,0.9)" />
                            <Text style={styles.metaText}>10:30 AM</Text>
                        </View>
                    </View>
                </Animated.View>
            </Animated.View>

            {/* Timeline scrollável */}
            <Animated.ScrollView
                onScroll={onScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Stats bar */}
                <View style={[styles.statsBar, { backgroundColor: theme.colors.surface }]}>
                    <View style={styles.statItem}>
                        <Ionicons name="images-outline" size={18} color={theme.colors.primary} />
                        <Text style={[styles.statText, { color: theme.colors.text }]}>
                            {media.length || 1} {media.length === 1 ? 'Photo' : 'Photos'}
                        </Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="heart-outline" size={18} color={theme.colors.primary} />
                        <Text style={[styles.statText, { color: theme.colors.text }]}>
                            {moment?.likeCount || 0} Likes
                        </Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="chatbubble-outline" size={18} color={theme.colors.primary} />
                        <Text style={[styles.statText, { color: theme.colors.text }]}>
                            {moment?.commentCount || 0} Comments
                        </Text>
                    </View>
                </View>

                {/* Timeline items */}
                {(media.length
                    ? media
                    : [{
                        id: 'mock',
                        url: coverUrl,
                        caption: 'Finally arrived! The view is absolutely breathtaking!'
                    } as any]
                ).map((m: any, idx: number) => (
                    <View key={m.id ?? idx} style={styles.timelineItem}>
                        {/* Timeline node */}
                        <View style={styles.timelineTrack}>
                            <View style={[
                                styles.timelineNode,
                                {
                                    backgroundColor: theme.colors.primary,
                                    borderColor: theme.colors.background,
                                }
                            ]}>
                                <Text style={styles.nodeNumber}>{idx + 1}</Text>
                            </View>
                            {idx !== media.length - 1 && (
                                <View style={[
                                    styles.timelineLine,
                                    { backgroundColor: theme.colors.border }
                                ]} />
                            )}
                        </View>

                        {/* Content card */}
                        <Pressable
                            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                            style={({ pressed }) => [
                                styles.contentCard,
                                {
                                    backgroundColor: theme.colors.surface2,
                                    borderColor: theme.colors.border,
                                    opacity: pressed ? 0.9 : 1,
                                }
                            ]}
                        >
                            <Image
                                source={{ uri: m.url }}
                                style={styles.cardImage}
                                resizeMode="cover"
                            />
                            {!!m.caption && (
                                <View style={styles.captionContainer}>
                                    <Text style={[styles.captionText, { color: theme.colors.text }]}>
                                        {m.caption}
                                    </Text>
                                </View>
                            )}
                        </Pressable>
                    </View>
                ))}

                {/* Bottom spacing */}
                <View style={{ height: 100 }} />
            </Animated.ScrollView>

            {/* FAB para comentários */}
            <Pressable
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setCommentsOpen(true);
                }}
                style={({ pressed }) => [
                    styles.fab,
                    {
                        backgroundColor: theme.colors.primary,
                        opacity: pressed ? 0.85 : 1,
                    },
                ]}
            >
                <Ionicons name="chatbubble-ellipses" size={24} color="#fff" />
                {(moment?.commentCount || 0) > 0 && (
                    <View style={styles.fabBadge}>
                        <Text style={styles.fabBadgeText}>
                            {moment?.commentCount}
                        </Text>
                    </View>
                )}
            </Pressable>

            {!!moment?.id && (
                <CommentsSheet
                    momentId={moment.id}
                    open={commentsOpen}
                    onClose={handleCloseComments}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    // Header
    headerContainer: {
        height: HEADER_H,
        position: 'relative',
        overflow: 'hidden',
    },
    headerImage: {
        ...StyleSheet.absoluteFillObject,
        width: '100%',
        height: HEADER_H + 100,
    },
    gradientOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.35)',
    },

    // Top bar
    topBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 100,
        zIndex: 10,
    },
    topBarContent: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 12,
    },
    topBarTitle: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },

    // Top actions
    topActions: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        zIndex: 11,
    },
    rightActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(10px)',
    },

    // Header text
    headerTextContainer: {
        position: 'absolute',
        bottom: 24,
        left: 20,
        right: 20,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 32,
        fontWeight: '900',
        lineHeight: 38,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 8,
    },
    headerMeta: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 12,
    },
    metaBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(0,0,0,0.4)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backdropFilter: 'blur(10px)',
    },
    metaText: {
        color: 'rgba(255,255,255,0.95)',
        fontSize: 12,
        fontWeight: '700',
    },

    // Scroll content
    scrollContent: {
        paddingTop: 16,
        paddingHorizontal: 20,
    },

    // Stats bar
    statsBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingVertical: 16,
        borderRadius: 16,
        marginBottom: 24,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        fontSize: 13,
        fontWeight: '700',
    },
    statDivider: {
        width: 1,
        height: 20,
        backgroundColor: 'rgba(128,128,128,0.2)',
    },

    // Timeline
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 20,
        gap: 16,
    },
    timelineTrack: {
        width: 24,
        alignItems: 'center',
        paddingTop: 4,
    },
    timelineNode: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 4,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    nodeNumber: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
    },
    timelineLine: {
        width: 3,
        flex: 1,
        marginTop: 8,
        borderRadius: 2,
    },

    // Content card
    contentCard: {
        flex: 1,
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden',
    },
    cardImage: {
        width: '100%',
        height: 280,
    },
    captionContainer: {
        padding: 16,
    },
    captionText: {
        fontSize: 14,
        fontWeight: '600',
        lineHeight: 20,
    },

    // FAB
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 32,
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#FF3B30',
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
        borderWidth: 2,
        borderColor: '#fff',
    },
    fabBadgeText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
    },
});
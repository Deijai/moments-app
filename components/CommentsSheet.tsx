import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Modal from 'react-native-modal';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCommentsStore } from '@/stores/commentsStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

type Props = {
    momentId: string;
    open: boolean;
    onClose: () => void;
};

export function CommentsSheet({ momentId, open, onClose }: Props) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { items, fetch } = useCommentsStore();

    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        if (open && momentId) {
            loadComments();
        }
    }, [open, momentId]);

    async function loadComments() {
        setIsLoading(true);
        try {
            await fetch(momentId);
        } catch (error) {
            console.error('Load comments error:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleSend() {
        if (!text.trim() || isSending) return;

        try {
            setIsSending(true);
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

            await useCommentsStore.getState().send(momentId, text);

            setText('');
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (error) {
            console.error('Send comment error:', error);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsSending(false);
        }
    }

    return (
        <Modal
            isVisible={open}
            onBackdropPress={onClose}
            onSwipeComplete={onClose}
            swipeDirection="down"
            style={styles.modal}
            propagateSwipe
            avoidKeyboard
        >
            <SafeAreaView
                style={[styles.container, { backgroundColor: theme.colors.background }]}
                edges={['bottom']}
            >
                {/* Header */}
                <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
                    <View style={styles.handleBar} />
                    <View style={styles.headerContent}>
                        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
                            Comments
                        </Text>
                        <Text style={[styles.headerCount, { color: theme.colors.text2 }]}>
                            {items.length}
                        </Text>
                    </View>
                </View>

                {/* Comments list */}
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color={theme.colors.primary} />
                    </View>
                ) : items.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="chatbubbles-outline" size={48} color={theme.colors.text2} />
                        <Text style={[styles.emptyText, { color: theme.colors.text2 }]}>
                            No comments yet
                        </Text>
                        <Text style={[styles.emptySubtext, { color: theme.colors.text2 }]}>
                            Be the first to comment!
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={items}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.listContent}
                        inverted
                        renderItem={({ item }) => (
                            <View style={styles.commentItem}>
                                <Image
                                    source={{
                                        uri: item.userPhotoURL || 'https://via.placeholder.com/40',
                                    }}
                                    style={styles.avatar}
                                />
                                <View style={styles.commentContent}>
                                    <View style={styles.commentHeader}>
                                        <Text style={[styles.userName, { color: theme.colors.text }]}>
                                            {item.userName || 'Anonymous'}
                                        </Text>
                                        <Text style={[styles.commentTime, { color: theme.colors.text2 }]}>
                                            {formatTime(item.createdAt)}
                                        </Text>
                                    </View>
                                    <Text style={[styles.commentText, { color: theme.colors.text }]}>
                                        {item.text}
                                    </Text>
                                </View>
                            </View>
                        )}
                    />
                )}

                {/* Input */}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
                >
                    <View
                        style={[
                            styles.inputContainer,
                            {
                                backgroundColor: theme.colors.surface,
                                borderTopColor: theme.colors.border,
                            },
                        ]}
                    >
                        <TextInput
                            value={text}
                            onChangeText={setText}
                            placeholder="Add a comment..."
                            placeholderTextColor={theme.colors.text2}
                            style={[
                                styles.input,
                                {
                                    color: theme.colors.text,
                                    backgroundColor: theme.colors.surface2,
                                },
                            ]}
                            multiline
                            maxLength={500}
                            editable={!isSending}
                        />
                        <Pressable
                            onPress={handleSend}
                            disabled={!text.trim() || isSending}
                            style={({ pressed }) => [
                                styles.sendBtn,
                                {
                                    backgroundColor:
                                        text.trim() && !isSending
                                            ? theme.colors.primary
                                            : theme.colors.border,
                                    opacity: pressed ? 0.7 : 1,
                                },
                            ]}
                        >
                            {isSending ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Ionicons name="send" size={18} color="#fff" />
                            )}
                        </Pressable>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
}

function formatTime(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 7) {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
}

const styles = StyleSheet.create({
    modal: {
        justifyContent: 'flex-end',
        margin: 0,
    },
    container: {
        maxHeight: '85%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    header: {
        paddingTop: 12,
        paddingBottom: 16,
        paddingHorizontal: 20,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    handleBar: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(128,128,128,0.3)',
        marginBottom: 16,
        alignSelf: 'center',
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    headerCount: {
        fontSize: 15,
        fontWeight: '700',
        opacity: 0.6,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 17,
        fontWeight: '700',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        fontWeight: '500',
        marginTop: 8,
        textAlign: 'center',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 16,
    },
    commentItem: {
        flexDirection: 'row',
        gap: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(128,128,128,0.2)',
    },
    commentContent: {
        flex: 1,
    },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    userName: {
        fontSize: 14,
        fontWeight: '700',
    },
    commentTime: {
        fontSize: 12,
        fontWeight: '600',
    },
    commentText: {
        fontSize: 15,
        fontWeight: '500',
        lineHeight: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
        gap: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
        maxHeight: 100,
        minHeight: 44,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 22,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
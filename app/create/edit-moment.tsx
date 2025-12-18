import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';

import { publishMoment } from '@/lib/momentService';
import { useAuthStore } from '@/stores/authStore';
import { useCreateMomentStore } from '@/stores/createMomentStore';
import { useMomentStore } from '@/stores/momentStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

export default function EditMoment() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { user } = useAuthStore();
    const { upsertMoment } = useMomentStore();

    const { title, setTitle, items, setItems, updateCaption, clear } = useCreateMomentStore();

    const [publishing, setPublishing] = useState(false);

    const canPublish = useMemo(() => title.trim().length > 0 && items.length > 0 && !!user, [title, items.length, user]);

    async function onPublish() {
        if (!canPublish) {
            Alert.alert('Missing info', 'Add a title and at least 1 photo.');
            return;
        }
        if (!user) return;

        try {
            setPublishing(true);
            const { moment, momentId } = await publishMoment({
                userId: user.uid,
                title: title.trim(),
                items,
            });

            upsertMoment(moment);
            clear();

            // vai para success (igual protótipo)
            router.replace({ pathname: '/create/success', params: { id: momentId } });
        } catch (e: any) {
            Alert.alert('Publish failed', e?.message ?? 'Could not publish.');
        } finally {
            setPublishing(false);
        }
    }

    function renderItem({ item, drag, isActive, getIndex }: RenderItemParams<(typeof items)[number]>) {
        const index = getIndex();
        return (
            <Pressable
                onLongPress={drag}
                disabled={publishing}
                style={[
                    styles.row,
                    {
                        backgroundColor: theme.colors.surface2,
                        borderColor: theme.colors.border,
                        opacity: isActive ? 0.9 : 1,
                    },
                ]}
            >
                <View style={styles.left}>
                    <View style={[styles.node, { borderColor: theme.colors.primary }]} />
                    <View style={[styles.line, { backgroundColor: theme.colors.border }]} />
                </View>

                <Image source={{ uri: item.uri }} style={styles.thumb} />

                <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.text, fontWeight: '900', fontSize: 12 }}>
                        {index === 0 ? 'Arrived at the old district…' : 'Found this hidden place…'}
                    </Text>

                    <TextInput
                        value={item.caption ?? ''}
                        onChangeText={(t) => updateCaption(item.id, t)}
                        placeholder="Write a caption…"
                        placeholderTextColor={theme.colors.text2}
                        style={[
                            styles.caption,
                            {
                                color: theme.colors.text2,
                                borderColor: theme.colors.border,
                                backgroundColor: theme.colors.surface
                            },
                        ]}
                        multiline
                        editable={!publishing}
                    />
                </View>

                <Ionicons name="reorder-two" size={18} color={theme.colors.text2} />
            </Pressable>
        );
    }

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            edges={['top']}
        >
            {/* header */}
            <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
                <Pressable
                    onPress={() => router.back()}
                    style={({ pressed }) => [
                        styles.backBtn,
                        { opacity: pressed ? 0.6 : 1 },
                    ]}
                >
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </Pressable>

                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
                    Edit Moment
                </Text>

                <Pressable
                    onPress={onPublish}
                    disabled={!canPublish || publishing}
                    style={({ pressed }) => [
                        styles.publish,
                        {
                            backgroundColor: canPublish ? theme.colors.primary : theme.colors.border,
                            opacity: pressed ? 0.85 : 1,
                        },
                    ]}
                >
                    <Text style={styles.publishText}>
                        {publishing ? 'Publishing…' : 'Publish'}
                    </Text>
                    {!publishing && <Ionicons name="chevron-forward" size={14} color="#fff" />}
                </Pressable>
            </View>

            {/* title block */}
            <View style={styles.titleSection}>
                <Text style={[styles.label, { color: theme.colors.primary }]}>
                    MOMENT TITLE
                </Text>
                <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Weekend in Kyoto"
                    placeholderTextColor={theme.colors.text2}
                    style={[styles.bigTitle, { color: theme.colors.text }]}
                    editable={!publishing}
                />
                <View style={styles.metaRow}>
                    <View style={[
                        styles.metaPill,
                        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }
                    ]}>
                        <Ionicons name="calendar-outline" size={12} color={theme.colors.text2} />
                        <Text style={[styles.metaText, { color: theme.colors.text2 }]}>
                            Oct 24, 2023
                        </Text>
                    </View>
                    <View style={[
                        styles.metaPill,
                        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }
                    ]}>
                        <Ionicons name="location-outline" size={12} color={theme.colors.text2} />
                        <Text style={[styles.metaText, { color: theme.colors.text2 }]}>
                            Kyoto, Japan
                        </Text>
                    </View>
                </View>

                <View style={styles.timelineHeader}>
                    <Text style={[styles.label2, { color: theme.colors.text2 }]}>
                        TIMELINE ({items.length})
                    </Text>
                    <Pressable
                        onPress={() => { }}
                        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                    >
                        <Text style={styles.selectAllText}>
                            Select All
                        </Text>
                    </Pressable>
                </View>
            </View>

            <DraggableFlatList
                data={items}
                keyExtractor={(it) => it.id}
                onDragEnd={({ data }) => setItems(data)}
                contentContainerStyle={styles.listContent}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    backBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: -8,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 8,
    },
    publish: {
        height: 36,
        paddingHorizontal: 16,
        borderRadius: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        minWidth: 90,
    },
    publishText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },

    titleSection: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12,
    },
    label: {
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 1,
    },
    bigTitle: {
        marginTop: 6,
        fontSize: 24,
        fontWeight: '900',
        lineHeight: 30,
    },

    metaRow: {
        marginTop: 12,
        flexDirection: 'row',
        gap: 8,
    },
    metaPill: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    metaText: {
        fontSize: 11,
        fontWeight: '700',
    },

    timelineHeader: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    label2: {
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 1,
    },
    selectAllText: {
        color: '#007AFF',
        fontWeight: '700',
        fontSize: 12,
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 24,
        gap: 12,
    },
    row: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },

    left: {
        width: 18,
        alignItems: 'center',
    },
    node: {
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 2,
        marginTop: 6,
    },
    line: {
        width: 2,
        flex: 1,
        borderRadius: 2,
        marginTop: 6,
    },

    thumb: {
        width: 64,
        height: 64,
        borderRadius: 12,
    },

    caption: {
        marginTop: 8,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 12,
        fontWeight: '600',
        minHeight: 44,
    },
});
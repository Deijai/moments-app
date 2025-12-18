import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
    FlatList,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';

import { Chip } from '@/components/Chip';
import { MasonryCard } from '@/components/MasonryCard';
import { useMomentStore } from '@/stores/momentStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

const CHIPS = ['Trending', 'Travel', 'Food', 'Friends'];

export default function Explore() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { moments } = useMomentStore();

    const [q, setQ] = useState('');
    const [chip, setChip] = useState('Trending');

    const data = useMemo(() => {
        const term = q.trim().toLowerCase();
        let list = moments;

        // (proto) chip apenas visual. Se quiser filtrar por tags, basta adicionar `tags` no Firestore.
        if (term) list = list.filter((m) => m.title.toLowerCase().includes(term));
        return list;
    }, [moments, q, chip]);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Search */}
            <View
                style={[
                    styles.search,
                    {
                        backgroundColor: theme.colors.surface2,
                        borderColor: theme.colors.border,
                    },
                ]}
            >
                <Ionicons
                    name="search-outline"
                    size={18}
                    color={theme.colors.text2}
                />
                <TextInput
                    value={q}
                    onChangeText={setQ}
                    placeholder="Search moments, tags, or places..."
                    placeholderTextColor={theme.colors.text2}
                    style={[styles.searchInput, { color: theme.colors.text }]}
                />
                <Pressable>
                    <Ionicons
                        name="options-outline"
                        size={18}
                        color={theme.colors.text2}
                    />
                </Pressable>
            </View>

            {/* Chips */}
            <FlatList
                data={CHIPS}
                keyExtractor={(it) => it}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 14,
                    paddingBottom: 10,
                    gap: 10,
                }}
                renderItem={({ item }) => (
                    <Chip
                        label={item}
                        active={chip === item}
                        onPress={() => setChip(item)}
                    />
                )}
            />

            {/* Masonry (2 col visual igual) */}
            <FlatList
                data={data}
                keyExtractor={(it) => it.id}
                numColumns={2}
                columnWrapperStyle={{ gap: 12 }}
                contentContainerStyle={{
                    paddingHorizontal: 14,
                    paddingBottom: 110,
                    gap: 12,
                }}
                renderItem={({ item, index }) => {
                    const tall = index % 3 === 0;
                    const h = tall ? 210 : 140;
                    return (
                        <View style={{ flex: 1 }}>
                            <MasonryCard
                                title={item.title}
                                coverUrl={item.coverUrl}
                                height={h}
                                onPress={() => router.push(`/moment/${item.id}`)}
                            />
                        </View>
                    );
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    search: {
        margin: 14,
        height: 44,
        borderRadius: 16,
        borderWidth: 1,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    searchInput: { flex: 1, fontSize: 12, fontWeight: '800' },
});

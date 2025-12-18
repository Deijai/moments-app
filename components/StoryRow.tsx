import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

type Story = { id: string; name: string; avatar: string };
const MOCK: Story[] = [
    { id: 'add', name: 'Add New', avatar: '' },
    { id: '1', name: 'Sarah', avatar: 'https://i.pravatar.cc/120?img=5' },
    { id: '2', name: 'Mike', avatar: 'https://i.pravatar.cc/120?img=12' },
    { id: '3', name: 'Jessica', avatar: 'https://i.pravatar.cc/120?img=32' },
];

export function StoryRow() {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <FlatList
            data={MOCK}
            keyExtractor={(it) => it.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 10 }}
            renderItem={({ item }) => {
                const isAdd = item.id === 'add';
                return (
                    <View style={{ width: 66, alignItems: 'center', marginRight: 12 }}>
                        <Pressable
                            style={[
                                styles.ring,
                                { borderColor: isAdd ? theme.colors.border : theme.colors.primary },
                            ]}
                        >
                            {isAdd ? (
                                <View style={[styles.addInner, { backgroundColor: theme.colors.surface2 }]}>
                                    <Ionicons name="add" size={18} color={theme.colors.primary} />
                                </View>
                            ) : (
                                <Image source={{ uri: item.avatar }} style={styles.avatar} />
                            )}
                        </Pressable>
                        <Text style={[styles.name, { color: theme.colors.text2 }]} numberOfLines={1}>
                            {item.name}
                        </Text>
                    </View>
                );
            }}
        />
    );
}

const styles = StyleSheet.create({
    ring: {
        width: 52,
        height: 52,
        borderRadius: 18,
        borderWidth: 2,
        padding: 3,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatar: { width: 44, height: 44, borderRadius: 16 },
    addInner: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    name: { marginTop: 6, fontSize: 10, fontWeight: '800' },
});

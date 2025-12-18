import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

export default function TabLayout() {
    const router = useRouter();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.text2,
                tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
                tabBarStyle: [
                    styles.tab,
                    {
                        backgroundColor: theme.colors.tabBg,
                        borderTopColor: theme.colors.border,
                    },
                ],
            }}
        >
            <Tabs.Screen
                name="feed"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size ?? 22} />,
                }}
            />

            <Tabs.Screen
                name="explore"
                options={{
                    title: 'Search',
                    tabBarIcon: ({ color, size }) => <Ionicons name="search-outline" color={color} size={size ?? 22} />,
                }}
            />

            <Tabs.Screen
                name="__create"
                options={{
                    title: '',
                    tabBarButton: () => (
                        <Pressable
                            onPress={() => router.push('/create/select-media')}
                            style={({ pressed }) => [
                                styles.centerWrap,
                                { opacity: pressed ? 0.9 : 1 },
                            ]}
                        >
                            <View style={[styles.centerBtn, { backgroundColor: theme.colors.primary, shadowColor: theme.colors.primary }]}>
                                <Ionicons name="add" size={24} color="#fff" />
                            </View>
                        </Pressable>
                    ),
                }}
            />

            <Tabs.Screen
                name="activity"
                options={{
                    title: 'Saved',
                    tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" color={color} size={size ?? 22} />,
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size ?? 22} />,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tab: {
        height: Platform.select({ ios: 84, android: 72, default: 72 }),
        paddingTop: 8,
        paddingBottom: Platform.select({ ios: 22, android: 10, default: 10 }),
        borderTopWidth: 1,
    },
    centerWrap: { width: 74, alignItems: 'center', justifyContent: 'center' },
    centerBtn: {
        width: 54,
        height: 54,
        borderRadius: 27,
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 14,
        elevation: 8,
    },
});

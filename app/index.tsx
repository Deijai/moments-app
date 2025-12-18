import { Redirect } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';

export default function Index() {
    const { user, boot } = useAuthStore();
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    useEffect(() => {
        const unsub = boot();
        return () => unsub?.();
    }, [boot]);

    if (user === undefined) {
        return (
            <View style={{ flex: 1, backgroundColor: theme.colors.background, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator />
            </View>
        );
    }

    return user ? <Redirect href="/(tabs)/feed" /> : <Redirect href={"/auth/index" as any} />;
}

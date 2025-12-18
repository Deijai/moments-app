import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function TimelineNode({ isLast }: { isLast: boolean }) {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    return (
        <View style={styles.wrap}>
            <View style={[styles.dot, { borderColor: theme.colors.primary }]} />
            {!isLast && (
                <View style={[styles.line, { backgroundColor: theme.colors.border }]} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        width: 26,
        alignItems: 'center',
    },
    dot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 3,
        backgroundColor: 'transparent',
        marginTop: 6,
    },
    line: {
        width: 2,
        flex: 1,
        marginTop: 6,
        borderRadius: 2,
    },
});

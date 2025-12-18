// app/_layout.tsx
import { Stack } from 'expo-router';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding/welcome" />
        <Stack.Screen name="auth/index" />

        <Stack.Screen name="(tabs)" />

        <Stack.Screen name="moment/[id]" />
        <Stack.Screen name="create/select-media" />
        <Stack.Screen name="create/edit-moment" />
        <Stack.Screen name="create/success" />
        <Stack.Screen name="settings/index" />
      </Stack>
    </GestureHandlerRootView>
  );
}

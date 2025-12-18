import type { ThemeMode } from '@/theme/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type State = { mode: ThemeMode; toggle: () => void; setMode: (m: ThemeMode) => void };

export const useThemeStore = create<State>()(
    persist(
        (set, get) => ({
            mode: 'light',
            toggle: () => set({ mode: get().mode === 'light' ? 'dark' : 'light' }),
            setMode: (m) => set({ mode: m }),
        }),
        {
            name: 'moment_theme',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);

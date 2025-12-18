import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type DraftMediaItem = {
    id: string;
    uri: string;
    width?: number;
    height?: number;
    caption?: string;
};

type State = {
    title: string;
    items: DraftMediaItem[];
    tags: string[];
    place: string;

    setTitle: (t: string) => void;
    setItems: (items: DraftMediaItem[]) => void;
    updateCaption: (id: string, caption: string) => void;

    setTags: (tags: string[]) => void;
    setPlace: (place: string) => void;

    toggleFromUri: (uri: string, width?: number, height?: number) => void;
    addFromUri: (uri: string, width?: number, height?: number) => void;
    clear: () => void;
};

export const useCreateMomentStore = create<State>()(
    persist(
        (set, get) => ({
            title: '',
            items: [],
            tags: ['travel'],
            place: 'Kyoto, Japan',

            setTitle: (t) => set({ title: t }),
            setItems: (items) => set({ items }),

            updateCaption: (id, caption) => {
                set({ items: get().items.map((it) => (it.id === id ? { ...it, caption } : it)) });
            },

            setTags: (tags) => set({ tags }),
            setPlace: (place) => set({ place }),

            toggleFromUri: (uri, width, height) => {
                const list = [...get().items];
                const idx = list.findIndex((x) => x.uri === uri);
                if (idx >= 0) list.splice(idx, 1);
                else list.push({
                    id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
                    uri,
                    width,
                    height,
                    caption: ''
                });
                set({ items: list });
            },

            addFromUri: (uri, width, height) => {
                const list = [...get().items];
                // Só adiciona se não existir
                const exists = list.some((x) => x.uri === uri);
                if (!exists) {
                    list.push({
                        id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
                        uri,
                        width,
                        height,
                        caption: ''
                    });
                    set({ items: list });
                }
            },

            clear: () => set({ title: '', items: [], tags: ['travel'], place: 'Kyoto, Japan' }),
        }),
        { name: 'moment_create_draft', storage: createJSONStorage(() => AsyncStorage) }
    )
);
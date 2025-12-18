import { fetchExploreMoments } from '@/lib/momentService';
import type { Moment } from '@/types/moment';
import { create } from 'zustand';

type State = {
    items: Moment[];
    isLoading: boolean;
    tag: string; // 'all' | 'travel' | 'food' etc
    trending: boolean;

    setTag: (t: string) => void;
    setTrending: (v: boolean) => void;
    refresh: () => Promise<void>;
};

export const useExploreStore = create<State>((set, get) => ({
    items: [],
    isLoading: false,
    tag: 'all',
    trending: true,

    setTag: (t) => set({ tag: t }),
    setTrending: (v) => set({ trending: v }),

    refresh: async () => {
        set({ isLoading: true });
        try {
            const { tag, trending } = get();
            const list = await fetchExploreMoments({ tag, trending });
            set({ items: list });
        } finally {
            set({ isLoading: false });
        }
    },
}));

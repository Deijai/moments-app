import { fetchFeedMoments } from '@/lib/momentService';
import type { Moment } from '@/types/moment';
import { create } from 'zustand';

type State = {
    items: Moment[];
    isLoading: boolean;
    refresh: () => Promise<void>;
};

export const useFeedStore = create<State>((set) => ({
    items: [],
    isLoading: false,
    refresh: async () => {
        set({ isLoading: true });
        try {
            const list = await fetchFeedMoments();
            set({ items: list });
        } finally {
            set({ isLoading: false });
        }
    },
}));

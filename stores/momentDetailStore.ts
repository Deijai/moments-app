import type { MomentMediaDoc } from '@/lib/momentService';
import { fetchMoment, fetchMomentMedia } from '@/lib/momentService';
import type { Moment } from '@/types/moment';
import { create } from 'zustand';

type State = {
    moment: Moment | null;
    media: MomentMediaDoc[];
    isLoading: boolean;
    load: (id: string) => Promise<void>;
};

export const useMomentDetailStore = create<State>((set) => ({
    moment: null,
    media: [],
    isLoading: false,

    load: async (id) => {
        set({ isLoading: true });
        try {
            const m = await fetchMoment(id);
            const media = await fetchMomentMedia(id);
            set({ moment: m, media });
        } finally {
            set({ isLoading: false });
        }
    },
}));

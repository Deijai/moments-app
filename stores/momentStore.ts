import { db } from '@/lib/firebase';
import type { Moment } from '@/types/moment';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { create } from 'zustand';

type State = {
    moments: Moment[];
    isLoading: boolean;
    error: string | null;

    fetchFeed: () => Promise<void>;
    upsertMoment: (m: Moment) => void;
    clear: () => void;
};

export const useMomentStore = create<State>((set, get) => ({
    moments: [],
    isLoading: false,
    error: null,

    fetchFeed: async () => {
        set({ isLoading: true, error: null });
        try {
            const col = collection(db, 'moments');
            const q = query(col, orderBy('createdAt', 'desc'), limit(50));
            const snap = await getDocs(q);

            const list: Moment[] = snap.docs.map((d) => {
                const data = d.data() as any;
                return {
                    id: d.id,
                    userId: data.userId,
                    title: data.title,
                    coverUrl: data.coverUrl,
                    mediaCount: data.mediaCount ?? 1,
                    createdAt: data.createdAt ?? Date.now(),
                    likeCount: data.likeCount ?? 0,
                    commentCount: data.commentCount ?? 0,
                };
            });

            set({ moments: list });
        } catch (e: any) {
            set({ error: e?.message ?? 'Failed to load feed.' });
        } finally {
            set({ isLoading: false });
        }
    },

    upsertMoment: (m) => {
        const list = [...get().moments];
        const idx = list.findIndex((x) => x.id === m.id);
        if (idx >= 0) list[idx] = m;
        else list.unshift(m);
        list.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        set({ moments: list });
    },

    clear: () => set({ moments: [], isLoading: false, error: null }),
}));

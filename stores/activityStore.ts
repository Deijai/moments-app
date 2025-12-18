import { db } from '@/lib/firebase';
import { collection, doc, getDocs, limit, orderBy, query, updateDoc } from 'firebase/firestore';
import { create } from 'zustand';

export type ActivityItem = {
    id: string;
    type: 'like' | 'comment' | 'follow';
    fromUid: string;
    fromName: string;
    fromPhotoURL: string;
    momentId?: string;
    momentCoverUrl?: string;
    text?: string;
    createdAt: number;
    read: boolean;
};

type State = {
    items: ActivityItem[];
    isLoading: boolean;
    fetch: (uid: string) => Promise<void>;
    markAllRead: (uid: string) => Promise<void>;
};

export const useActivityStore = create<State>((set, get) => ({
    items: [],
    isLoading: false,

    fetch: async (uid) => {
        set({ isLoading: true });
        try {
            const col = collection(db, 'users', uid, 'activities');
            const q = query(col, orderBy('createdAt', 'desc'), limit(100));
            const snap = await getDocs(q);
            set({ items: snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) });
        } finally {
            set({ isLoading: false });
        }
    },

    markAllRead: async (uid) => {
        const list = get().items;
        await Promise.all(
            list.filter((x) => !x.read).map((x) => updateDoc(doc(db, 'users', uid, 'activities', x.id), { read: true }))
        );
        set({ items: list.map((x) => ({ ...x, read: true })) });
    },
}));

import { ensureUserDoc, getUser } from '@/lib/userService';
import type { AppUser } from '@/types/user';
import { create } from 'zustand';

type State = {
    me: AppUser | null;
    isLoading: boolean;
    loadMe: (params: { uid: string; email?: string | null; displayName?: string | null; photoURL?: string | null }) => Promise<void>;
    refreshMe: (uid: string) => Promise<void>;
};

export const useUserStore = create<State>((set) => ({
    me: null,
    isLoading: false,

    loadMe: async (params) => {
        set({ isLoading: true });
        try {
            const u = await ensureUserDoc(params);
            set({ me: u });
        } finally {
            set({ isLoading: false });
        }
    },

    refreshMe: async (uid) => {
        set({ isLoading: true });
        try {
            const u = await getUser(uid);
            set({ me: u });
        } finally {
            set({ isLoading: false });
        }
    },
}));

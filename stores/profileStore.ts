import { fetchUserMoments } from '@/lib/momentService';
import { getUser } from '@/lib/userService';
import type { Moment } from '@/types/moment';
import type { AppUser } from '@/types/user';
import { create } from 'zustand';

type State = {
    profile: AppUser | null;
    moments: Moment[];
    isLoading: boolean;
    loadMyProfile: (uid: string) => Promise<void>;
};

export const useProfileStore = create<State>((set) => ({
    profile: null,
    moments: [],
    isLoading: false,

    loadMyProfile: async (uid) => {
        set({ isLoading: true });
        try {
            const u = await getUser(uid);
            const m = await fetchUserMoments(uid);
            set({ profile: u, moments: m });
        } finally {
            set({ isLoading: false });
        }
    },
}));

import { auth } from '@/lib/firebase';
import { ensureUserDoc } from '@/lib/userService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    User,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
} from 'firebase/auth';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type State = {
    // undefined = ainda carregando listener
    // null = deslogado
    user: User | null | undefined;

    isLoading: boolean;
    error: string | null;

    boot: () => () => void;
    clearError: () => void;

    signIn: (email: string, pass: string) => Promise<void>;
    signUp: (email: string, pass: string, name?: string) => Promise<void>;
    logout: () => Promise<void>;
};

export const useAuthStore = create<State>()(
    persist(
        (set) => ({
            user: undefined,
            isLoading: false,
            error: null,

            boot: () => {
                const unsub = onAuthStateChanged(auth, (u) => {
                    set({ user: u ?? null });
                });
                return unsub;
            },

            clearError: () => set({ error: null }),

            signIn: async (email, pass) => {
                set({ isLoading: true, error: null });
                try {
                    await signInWithEmailAndPassword(auth, email.trim(), pass);
                    const u = auth.currentUser;
                    if (u) await ensureUserDoc({ uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL });
                    // user será preenchido pelo onAuthStateChanged
                } catch (e: any) {
                    set({ error: e?.message ?? 'Failed to sign in.' });
                    throw e;
                } finally {
                    set({ isLoading: false });
                }
            },

            signUp: async (email, pass, name) => {
                set({ isLoading: true, error: null });
                try {
                    const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);

                    // salva displayName
                    if (name?.trim()) {
                        await updateProfile(cred.user, { displayName: name.trim() });
                        const u = auth.currentUser ?? cred.user;
                        await ensureUserDoc({ uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL });
                        set({ user: u });

                    }
                } catch (e: any) {
                    set({ error: e?.message ?? 'Failed to sign up.' });
                    throw e;
                } finally {
                    set({ isLoading: false });
                }
            },

            logout: async () => {
                await signOut(auth);
                set({ user: null });
            },
        }),
        {
            name: 'moment_auth',
            storage: createJSONStorage(() => AsyncStorage),

            // ✅ Recomendo NÃO persistir o objeto User do Firebase.
            // O Firebase já mantém sessão sozinho.
            partialize: (s) => ({ user: undefined }),
        }
    )
);

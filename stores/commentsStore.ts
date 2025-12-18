import { db } from '@/lib/firebase';
import { useAuthStore } from '@/stores/authStore';
import {
    addDoc,
    collection,
    doc,
    getDocs,
    limit,
    orderBy,
    query,
    runTransaction,
    serverTimestamp
} from 'firebase/firestore';
import { create } from 'zustand';

export type Comment = {
    id: string;
    userId: string;
    userName?: string | null;
    userPhotoURL?: string | null;
    text: string;
    createdAt: number;
};

type State = {
    items: Comment[];
    fetch: (momentId: string) => Promise<void>;
    send: (momentId: string, text: string) => Promise<void>;
};

export const useCommentsStore = create<State>((set, get) => ({
    items: [],

    fetch: async (momentId) => {
        const col = collection(db, 'moments', momentId, 'comments');
        const q = query(col, orderBy('createdAt', 'desc'), limit(100));
        const snap = await getDocs(q);
        set({
            items: snap.docs.map((d) => {
                const data: any = d.data();
                return {
                    id: d.id,
                    userId: data.userId,
                    userName: data.userName ?? null,
                    userPhotoURL: data.userPhotoURL ?? null,
                    text: data.text,
                    createdAt: data.createdAt ?? Date.now(),
                };
            }),
        });
    },

    send: async (momentId, text) => {
        const u = useAuthStore.getState().user;
        if (!u) return;

        const t = text.trim();
        if (!t) return;

        // 1) escreve comentário
        const col = collection(db, 'moments', momentId, 'comments');
        const docRef = await addDoc(col, {
            userId: u.uid,
            userName: u.displayName ?? u.email ?? 'User',
            userPhotoURL: u.photoURL ?? '',
            text: t,
            createdAt: Date.now(),
            createdAtServer: serverTimestamp(),
        });

        // 2) atualiza contagem + activity com transaction
        await runTransaction(db, async (tx) => {
            const momentRef = doc(db, 'moments', momentId);
            const momentSnap = await tx.get(momentRef);
            if (!momentSnap.exists()) return;

            const ownerUid = momentSnap.data()?.userId as string;
            const coverUrl = momentSnap.data()?.coverUrl as string;
            const count = momentSnap.data()?.commentCount ?? 0;

            tx.update(momentRef, { commentCount: count + 1 });

            if (ownerUid && ownerUid !== u.uid) {
                const actRef = doc(db, 'users', ownerUid, 'activities', `${Date.now()}_${u.uid}_comment_${momentId}`);
                tx.set(actRef, {
                    type: 'comment',
                    fromUid: u.uid,
                    fromName: u.displayName ?? u.email ?? 'User',
                    fromPhotoURL: u.photoURL ?? '',
                    momentId,
                    momentCoverUrl: coverUrl ?? '',
                    text: t,
                    createdAt: Date.now(),
                    read: false,
                });
            }
        });

        // 3) atualiza lista local
        set({
            items: [
                {
                    id: docRef.id,
                    userId: u.uid,
                    userName: u.displayName ?? u.email ?? 'User',
                    userPhotoURL: u.photoURL ?? '',
                    text: t,
                    createdAt: Date.now(),
                },
                ...get().items,
            ],
        });
    },
}));

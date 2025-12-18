import { db } from '@/lib/firebase';
import type { AppUser } from '@/types/user';
import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
} from 'firebase/firestore';

export function defaultUser(params: {
    uid: string;
    email?: string | null;
    displayName?: string | null;
    photoURL?: string | null;
}): AppUser {
    const now = Date.now();
    return {
        uid: params.uid,
        email: params.email ?? '',
        displayName: params.displayName ?? 'User',
        photoURL: params.photoURL ?? '',
        bio: 'Capturing the little moments that make life big.',
        location: 'NYC based',

        momentsCount: 0,
        followersCount: 0,
        followingCount: 0,

        isPrivate: true,
        notifications: { push: true, email: 'digest' },
        theme: 'light',

        createdAt: now,
        updatedAt: now,
    };
}

export async function ensureUserDoc(params: {
    uid: string;
    email?: string | null;
    displayName?: string | null;
    photoURL?: string | null;
}) {
    const ref = doc(db, 'users', params.uid);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
        const u = defaultUser(params);
        await setDoc(ref, u);
        return u;
    }

    // mantém atualizado (sem sobrescrever campos do usuário)
    await updateDoc(ref, {
        email: params.email ?? '',
        displayName: params.displayName ?? 'User',
        photoURL: params.photoURL ?? '',
        updatedAt: Date.now(),
    });

    const updated = await getDoc(ref);
    return updated.data() as AppUser;
}

export async function getUser(uid: string) {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as AppUser) : null;
}

export async function updateUser(uid: string, patch: Partial<AppUser>) {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, { ...patch, updatedAt: Date.now() });
}

import { db } from '@/lib/firebase';
import { uploadImageAsync } from '@/lib/upload';
import type { DraftMediaItem } from '@/stores/createMomentStore';
import type { Moment } from '@/types/moment';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    setDoc,
} from 'firebase/firestore';

export type MomentMediaDoc = {
    id: string;
    url: string;
    caption?: string;
    order: number;
    createdAt: number;
    width?: number;
    height?: number;
};

export async function publishMoment(params: {
    userId: string;
    title: string;
    items: DraftMediaItem[];
    tags?: string[];
    place?: string;
}) {
    const momentId = `${params.userId}_${Date.now()}`;
    const momentRef = doc(db, 'moments', momentId);

    // cria moment + incrementa momentsCount do user
    await runTransaction(db, async (tx) => {
        const userRef = doc(db, 'users', params.userId);
        const userSnap = await tx.get(userRef);

        tx.set(momentRef, {
            userId: params.userId,
            title: params.title,
            coverUrl: '',
            mediaCount: params.items.length,
            createdAt: Date.now(),
            likeCount: 0,
            commentCount: 0,
            tags: params.tags ?? ['travel'],
            place: params.place ?? 'Kyoto, Japan',
            createdAtServer: serverTimestamp(),
        });

        if (userSnap.exists()) {
            const c = userSnap.data()?.momentsCount ?? 0;
            tx.update(userRef, { momentsCount: c + 1, updatedAt: Date.now() });
        }
    });

    const mediaCol = collection(db, 'moments', momentId, 'media');

    const uploaded: MomentMediaDoc[] = [];
    for (let i = 0; i < params.items.length; i++) {
        const it = params.items[i];
        const mediaId = it.id;

        const url = await uploadImageAsync({
            uri: it.uri,
            path: `moments/${params.userId}/${momentId}/${mediaId}.jpg`,
        });

        await setDoc(doc(mediaCol, mediaId), {
            url,
            caption: it.caption ?? '',
            order: i,
            createdAt: Date.now(),
            width: it.width ?? null,
            height: it.height ?? null,
        });

        uploaded.push({
            id: mediaId,
            url,
            caption: it.caption ?? '',
            order: i,
            createdAt: Date.now(),
            width: it.width,
            height: it.height,
        });
    }

    // seta coverUrl no moment
    await runTransaction(db, async (tx) => {
        const snap = await tx.get(momentRef);
        if (!snap.exists()) return;
        tx.update(momentRef, { coverUrl: uploaded[0]?.url ?? '' });
    });

    const moment: Moment = {
        id: momentId,
        userId: params.userId,
        title: params.title,
        coverUrl: uploaded[0]?.url ?? '',
        mediaCount: params.items.length,
        createdAt: Date.now(),
        likeCount: 0,
        commentCount: 0,
        tags: params.tags ?? ['travel'],
        place: params.place ?? 'Kyoto, Japan',
    };

    return { moment, momentId };
}

export async function fetchFeedMoments() {
    const col = collection(db, 'moments');
    const q = query(col, orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Moment[];
}

export async function fetchExploreMoments(params: { tag?: string; trending?: boolean }) {
    const col = collection(db, 'moments');

    // simples: trending = orderBy likeCount, senão orderBy createdAt
    const q = params.trending
        ? query(col, orderBy('likeCount', 'desc'), limit(60))
        : query(col, orderBy('createdAt', 'desc'), limit(60));

    const snap = await getDocs(q);
    let list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Moment[];

    if (params.tag && params.tag !== 'all') {
        list = list.filter((m) => (m.tags ?? []).includes(params.tag!));
    }
    return list;
}

export async function fetchUserMoments(uid: string) {
    const col = collection(db, 'moments');
    const q = query(col, orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return (snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Moment[]).filter((m) => m.userId === uid);
}

export async function fetchMoment(momentId: string) {
    const ref = doc(db, 'moments', momentId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as any) } as Moment;
}

export async function fetchMomentMedia(momentId: string) {
    const col = collection(db, 'moments', momentId, 'media');
    const q = query(col, orderBy('order', 'asc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
        const d: any = docSnap.data();
        return {
            id: docSnap.id,
            url: d.url,
            caption: d.caption ?? '',
            order: d.order ?? 0,
            createdAt: d.createdAt ?? Date.now(),
            width: d.width ?? undefined,
            height: d.height ?? undefined,
        } as MomentMediaDoc;
    });
}

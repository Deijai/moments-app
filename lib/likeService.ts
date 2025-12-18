import { db } from '@/lib/firebase';
import { doc, getDoc, runTransaction } from 'firebase/firestore';

export async function hasLiked(momentId: string, uid: string) {
    const ref = doc(db, 'moments', momentId, 'likes', uid);
    const snap = await getDoc(ref);
    return snap.exists();
}

export async function toggleLike(params: {
    momentId: string;
    momentOwnerUid: string;
    momentCoverUrl: string;
    myUid: string;
    myName: string;
    myPhotoURL: string;
}) {
    const { momentId, myUid } = params;

    await runTransaction(db, async (tx) => {
        const likeRef = doc(db, 'moments', momentId, 'likes', myUid);
        const momentRef = doc(db, 'moments', momentId);

        const likeSnap = await tx.get(likeRef);
        const momentSnap = await tx.get(momentRef);
        if (!momentSnap.exists()) return;

        const likeCount = momentSnap.data()?.likeCount ?? 0;

        if (likeSnap.exists()) {
            tx.delete(likeRef);
            tx.update(momentRef, { likeCount: Math.max(0, likeCount - 1) });
            return;
        }

        tx.set(likeRef, { uid: myUid, createdAt: Date.now() });
        tx.update(momentRef, { likeCount: likeCount + 1 });

        if (params.momentOwnerUid !== myUid) {
            const actRef = doc(db, 'users', params.momentOwnerUid, 'activities', `${Date.now()}_${myUid}_like_${momentId}`);
            tx.set(actRef, {
                type: 'like',
                fromUid: myUid,
                fromName: params.myName,
                fromPhotoURL: params.myPhotoURL,
                momentId,
                momentCoverUrl: params.momentCoverUrl,
                createdAt: Date.now(),
                read: false,
            });
        }
    });
}

import { db } from '@/lib/firebase';
import { doc, getDoc, runTransaction } from 'firebase/firestore';

export async function isFollowing(myUid: string, targetUid: string) {
    const ref = doc(db, 'users', myUid, 'following', targetUid);
    const snap = await getDoc(ref);
    return snap.exists();
}

export async function followUser(params: {
    myUid: string;
    myName: string;
    myPhotoURL: string;
    targetUid: string;
}) {
    const { myUid, targetUid } = params;

    await runTransaction(db, async (tx) => {
        const myFollowingRef = doc(db, 'users', myUid, 'following', targetUid);
        const targetFollowersRef = doc(db, 'users', targetUid, 'followers', myUid);

        const myUserRef = doc(db, 'users', myUid);
        const targetUserRef = doc(db, 'users', targetUid);

        const already = await tx.get(myFollowingRef);
        if (already.exists()) return;

        tx.set(myFollowingRef, { uid: targetUid, createdAt: Date.now() });
        tx.set(targetFollowersRef, { uid: myUid, createdAt: Date.now() });

        const mySnap = await tx.get(myUserRef);
        const targetSnap = await tx.get(targetUserRef);

        tx.update(myUserRef, { followingCount: (mySnap.data()?.followingCount ?? 0) + 1 });
        tx.update(targetUserRef, { followersCount: (targetSnap.data()?.followersCount ?? 0) + 1 });

        const actRef = doc(db, 'users', targetUid, 'activities', `${Date.now()}_${myUid}_follow`);
        tx.set(actRef, {
            type: 'follow',
            fromUid: myUid,
            fromName: params.myName,
            fromPhotoURL: params.myPhotoURL,
            createdAt: Date.now(),
            read: false,
        });
    });
}

export async function unfollowUser(params: { myUid: string; targetUid: string }) {
    const { myUid, targetUid } = params;

    await runTransaction(db, async (tx) => {
        const myFollowingRef = doc(db, 'users', myUid, 'following', targetUid);
        const targetFollowersRef = doc(db, 'users', targetUid, 'followers', myUid);

        const myUserRef = doc(db, 'users', myUid);
        const targetUserRef = doc(db, 'users', targetUid);

        const already = await tx.get(myFollowingRef);
        if (!already.exists()) return;

        tx.delete(myFollowingRef);
        tx.delete(targetFollowersRef);

        const mySnap = await tx.get(myUserRef);
        const targetSnap = await tx.get(targetUserRef);

        tx.update(myUserRef, { followingCount: Math.max(0, (mySnap.data()?.followingCount ?? 0) - 1) });
        tx.update(targetUserRef, { followersCount: Math.max(0, (targetSnap.data()?.followersCount ?? 0) - 1) });
    });
}

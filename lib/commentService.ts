import {
    addDoc,
    collection,
    doc,
    getDocs,
    increment,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export type Comment = {
    id: string;
    momentId: string;
    userId: string;
    userName: string;
    userPhotoURL: string;
    text: string;
    createdAt: number;
};

export async function addComment(params: {
    momentId: string;
    momentOwnerUid: string;
    userId: string;
    userName: string;
    userPhotoURL: string;
    text: string;
}) {
    const { momentId, momentOwnerUid, userId, userName, userPhotoURL, text } = params;

    // Adiciona o comentário
    const commentRef = await addDoc(collection(db, 'moments', momentId, 'comments'), {
        userId,
        userName,
        userPhotoURL,
        text,
        createdAt: serverTimestamp(),
    });

    // Incrementa o contador de comentários
    await updateDoc(doc(db, 'moments', momentId), {
        commentCount: increment(1),
    });

    // Cria notificação para o dono do momento (se não for ele mesmo)
    if (userId !== momentOwnerUid) {
        await addDoc(collection(db, 'users', momentOwnerUid, 'activities'), {
            type: 'comment',
            fromUid: userId,
            fromName: userName,
            fromPhotoURL: userPhotoURL,
            momentId,
            text,
            createdAt: serverTimestamp(),
            read: false,
        });
    }

    return commentRef.id;
}

export async function fetchComments(momentId: string): Promise<Comment[]> {
    const q = query(
        collection(db, 'moments', momentId, 'comments'),
        orderBy('createdAt', 'asc')
    );

    const snap = await getDocs(q);

    return snap.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            momentId,
            userId: data.userId,
            userName: data.userName,
            userPhotoURL: data.userPhotoURL,
            text: data.text,
            createdAt: data.createdAt?.toMillis() || Date.now(),
        };
    });
}
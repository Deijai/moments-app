import { storage } from '@/lib/firebase';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

export async function uploadImageAsync(params: { uri: string; path: string }) {
    const res = await fetch(params.uri);
    const blob = await res.blob();

    const storageRef = ref(storage, params.path);
    await uploadBytes(storageRef, blob);
    return await getDownloadURL(storageRef);
}

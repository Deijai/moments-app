export type AppUser = {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string;
    bio: string;
    location: string;

    momentsCount: number;
    followersCount: number;
    followingCount: number;

    isPrivate: boolean;
    notifications: { push: boolean; email: 'off' | 'digest' | 'all' };
    theme: 'light' | 'dark';

    createdAt: number;
    updatedAt: number;
};

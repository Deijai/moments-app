export type MomentMedia = {
    id: string;
    url: string;
    width?: number;
    height?: number;
    caption?: string;
    createdAt: number;
};

export type Moment = {
    id: string;
    userId: string;
    title: string;
    coverUrl: string;
    mediaCount: number;
    createdAt: number;
    likeCount: number;
    commentCount: number;
    tags: string[];
    place: string;
};

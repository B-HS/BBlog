export const QUERY_KEY = {
    SESSION: ['session'],
    VIEWER: {
        ALL: ['viewer'],
        ADMIN_POST_COUNTS: ['viewer', 'admin-post-counts'],
        IMAGES: ['viewer', 'images'],
        COMMENTS: (postId: number) => ['viewer', 'comments', postId] as const,
    },
    MESSAGE: {
        PAGE: (page: number) => ['message', 'page', page] as const,
    },
} as const

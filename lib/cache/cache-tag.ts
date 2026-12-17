export const CACHE_TAG = {
    POSTS: 'posts',
    POST: (postId: number) => `post:${postId}`,
    COMMENTS: (postId: number) => `comments:${postId}`,
    CATEGORIES: 'categories',
    TAGS: 'tags',
    LOGS: 'logs',
    SITE_SETTINGS: 'site-settings',
} as const

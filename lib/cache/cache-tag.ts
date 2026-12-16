export const CACHE_TAG = {
    POSTS: 'posts',
    POST: (postId: number) => `post:${postId}`,
    COMMENTS: (postId: number) => `comments:${postId}`,
    CATEGORIES: 'categories',
    TAGS: 'tags',
    LOGS: 'logs',
    SITE_LINKS: 'site-links',
} as const

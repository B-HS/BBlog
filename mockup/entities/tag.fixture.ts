import type { TagRecord } from '@entities/tag.type'

export const TAG_FIXTURES = [
    { tagId: 1, tag: 'app-router' },
    { tagId: 2, tag: 'rsc' },
    { tagId: 3, tag: 'cache' },
    { tagId: 4, tag: 'react-query' },
    { tagId: 5, tag: 'zod' },
    { tagId: 6, tag: 'bun' },
    { tagId: 7, tag: 'vercel' },
    { tagId: 8, tag: 'drizzle' },
    { tagId: 9, tag: 'hono' },
    { tagId: 10, tag: 'better-auth' },
    { tagId: 11, tag: 'tailwind' },
    { tagId: 12, tag: 'a11y' },
    { tagId: 13, tag: 'performance' },
    { tagId: 14, tag: 'ime' },
    { tagId: 15, tag: 'testing' },
    { tagId: 16, tag: 'react-compiler' },
    { tagId: 17, tag: 'design-system' },
    { tagId: 18, tag: 'css-grid' },
    { tagId: 19, tag: 'markdown' },
    { tagId: 20, tag: 'r2' },
    { tagId: 21, tag: 'generics' },
    { tagId: 22, tag: 'hydration' },
    { tagId: 23, tag: 'retrospective' },
    { tagId: 24, tag: 'playwright' },
] as const satisfies readonly TagRecord[]

export type TagName = (typeof TAG_FIXTURES)[number]['tag']

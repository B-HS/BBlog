import type { CategoryRecord } from '@entities/category.type'

export const CATEGORY_ID = {
    REACT: 1,
    NEXTJS: 2,
    TYPESCRIPT: 3,
    STYLE: 4,
    BACKEND: 5,
    INFRA: 6,
    RETROSPECTIVE: 7,
} as const

export const CATEGORY_FIXTURES = [
    { categoryId: CATEGORY_ID.REACT, category: 'React', isHide: false },
    { categoryId: CATEGORY_ID.NEXTJS, category: 'Next.js', isHide: false },
    { categoryId: CATEGORY_ID.TYPESCRIPT, category: 'TypeScript', isHide: false },
    { categoryId: CATEGORY_ID.STYLE, category: 'CSS · 디자인 시스템', isHide: false },
    { categoryId: CATEGORY_ID.BACKEND, category: '백엔드', isHide: false },
    { categoryId: CATEGORY_ID.INFRA, category: '도구 · 인프라', isHide: false },
    { categoryId: CATEGORY_ID.RETROSPECTIVE, category: '회고', isHide: false },
] as const satisfies readonly CategoryRecord[]

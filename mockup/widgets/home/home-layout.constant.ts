import type { PostCardMatrixColumns } from '@widgets/post-card/post-card-matrix.type'

export const HOME_NOTICE_LIMIT = 3
export const HOME_TAG_LIMIT = 20
export const HOME_LOG_LIMIT = 5

export const HOME_LATEST_COLUMNS = { 'base': 1, 'md': 2, '2xl': 3, '3xl': 4, '4xl': 5 } as const satisfies PostCardMatrixColumns

export const HOME_LATEST_REVEAL_STEPS = [
    { fromIndex: 6, className: 'max-md:hidden' },
    { fromIndex: 12, className: 'max-xl:hidden' },
    { fromIndex: 14, className: 'max-2xl:hidden' },
    { fromIndex: 21, className: 'max-3xl:hidden' },
    { fromIndex: 28, className: 'max-4xl:hidden' },
] as const

export const HOME_LATEST_LIMIT = 35

export const HOME_SECTION_CLASS = 'flex min-w-0 flex-col bg-card'

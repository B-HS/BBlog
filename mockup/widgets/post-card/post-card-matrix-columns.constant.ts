import type { PostCardMatrixColumns } from '@widgets/post-card/post-card-matrix.type'

export const POST_CARD_MATRIX_COLUMNS = {
    HOME: { 'base': 1, 'md': 2, '3xl': 3, '4xl': 4, '5xl': 6 },
    LIST: { 'base': 1, 'md': 2, 'xl': 3, '3xl': 4, '5xl': 6 },
} as const satisfies Record<string, PostCardMatrixColumns>

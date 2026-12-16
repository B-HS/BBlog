import type { FC, ReactNode } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { LineClipFrame } from '@lib/layout/line-clip-frame'
import type { PostCardMatrixBreakpoint, PostCardMatrixColumnCount, PostCardMatrixColumns } from '@widgets/post-card/post-card-matrix.type'

const MATRIX_BREAKPOINTS = ['base', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'] as const satisfies readonly PostCardMatrixBreakpoint[]

const MATRIX_COLUMN_CLASS = {
    'base': { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5', 6: 'grid-cols-6' },
    'sm': { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4', 5: 'sm:grid-cols-5', 6: 'sm:grid-cols-6' },
    'md': { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4', 5: 'md:grid-cols-5', 6: 'md:grid-cols-6' },
    'lg': { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' },
    'xl': { 1: 'xl:grid-cols-1', 2: 'xl:grid-cols-2', 3: 'xl:grid-cols-3', 4: 'xl:grid-cols-4', 5: 'xl:grid-cols-5', 6: 'xl:grid-cols-6' },
    '2xl': { 1: '2xl:grid-cols-1', 2: '2xl:grid-cols-2', 3: '2xl:grid-cols-3', 4: '2xl:grid-cols-4', 5: '2xl:grid-cols-5', 6: '2xl:grid-cols-6' },
    '3xl': { 1: '3xl:grid-cols-1', 2: '3xl:grid-cols-2', 3: '3xl:grid-cols-3', 4: '3xl:grid-cols-4', 5: '3xl:grid-cols-5', 6: '3xl:grid-cols-6' },
    '4xl': { 1: '4xl:grid-cols-1', 2: '4xl:grid-cols-2', 3: '4xl:grid-cols-3', 4: '4xl:grid-cols-4', 5: '4xl:grid-cols-5', 6: '4xl:grid-cols-6' },
    '5xl': { 1: '5xl:grid-cols-1', 2: '5xl:grid-cols-2', 3: '5xl:grid-cols-3', 4: '5xl:grid-cols-4', 5: '5xl:grid-cols-5', 6: '5xl:grid-cols-6' },
} as const satisfies Record<PostCardMatrixBreakpoint, Record<PostCardMatrixColumnCount, string>>

type PostCardMatrixProps = {
    columns: PostCardMatrixColumns
    label?: string
    isBusy?: boolean
    className?: string
    children: ReactNode
}

export const PostCardMatrix: FC<PostCardMatrixProps> = ({ columns, label, isBusy = false, className, children }) => {
    const columnClassNames = MATRIX_BREAKPOINTS.map((breakpoint) => {
        const count = columns[breakpoint]

        return count ? MATRIX_COLUMN_CLASS[breakpoint][count] : null
    })

    return (
        <LineClipFrame data-slot='post-card-matrix' aria-busy={isBusy || undefined} className={cn('bg-background', className)}>
            <ul aria-label={label} className={cn('-me-px -mb-px grid *:border-e *:border-b *:border-border', columnClassNames)}>
                {children}
            </ul>
        </LineClipFrame>
    )
}

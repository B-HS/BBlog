import { cn } from '@sharpening/shadcn/lib/cn'

export const POST_DETAIL_GRID_CLASS_NAME = cn(
    'grid min-w-0 flex-1 grid-rows-[auto_auto_auto_1fr] gap-px bg-border lg:grid-rows-[auto_1fr]',
    'lg:grid-cols-[calc(var(--sp-dim-sidebar-width)_-_var(--sp-space-gutter))_minmax(0,1fr)]',
)

export const POST_DETAIL_AREA_CLASS_NAME = {
    BODY: 'lg:col-start-2 lg:row-start-1',
    ASIDE: 'lg:col-start-1 lg:row-span-2 lg:row-start-1',
    COMMENTS: 'lg:col-start-2 lg:row-start-2',
} as const

export const POST_DETAIL_ASIDE_CLASS_NAME = 'flex min-w-0 flex-col bg-sidebar'
export const POST_DETAIL_ASIDE_STICKY_CLASS_NAME = cn(
    'flex min-w-0 flex-col border-border bg-card lg:border-b',
    'lg:[@media(height>=895px)]:sticky lg:[@media(height>=895px)]:top-header lg:[@media(height<895px)]:contents',
)
export const POST_DETAIL_ASIDE_NAV_CLASS_NAME = cn(
    'flex min-w-0 flex-col border-border bg-card',
    'lg:[@media(height<895px)]:sticky lg:[@media(height<895px)]:top-header lg:[@media(height<895px)]:border-b',
)

export const POST_DETAIL_RAIL_CLASS_NAME = 'hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block'

export const POST_DETAIL_BODY_SLOT = 'post-detail-body'

export const POST_DETAIL_PAGE_ID = 'article-detail'

export const POST_PREVIEW_GRID_CLASS_NAME = cn(
    'grid min-w-0 flex-1 grid-rows-[1fr_auto] gap-px bg-border lg:grid-rows-[1fr]',
    'lg:grid-cols-[calc(var(--sp-dim-sidebar-width)_-_var(--sp-space-gutter))_minmax(0,1fr)]',
)

export const POST_PREVIEW_AREA_CLASS_NAME = {
    BODY: 'lg:col-start-2 lg:row-start-1',
    ASIDE: 'lg:col-start-1 lg:row-start-1',
} as const

export const POST_PREVIEW_ASIDE_STICKY_CLASS_NAME = 'flex min-w-0 flex-col border-border bg-card lg:sticky lg:top-header lg:border-b'

export const POST_PREVIEW_PAGE_ID = 'article-preview'

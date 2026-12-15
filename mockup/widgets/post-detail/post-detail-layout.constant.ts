export const POST_DETAIL_BAND_CLASS_NAME = 'grid min-w-0 gap-px bg-border xl:grid-cols-12'

export const POST_DETAIL_SPAN_CLASS_NAME = {
    HEAD: 'xl:col-span-8 4xl:col-span-6 5xl:col-span-4',
    FACTS: 'xl:col-span-4 4xl:col-span-6 5xl:col-span-8',
    BODY: 'xl:col-span-8 4xl:col-span-6 4xl:row-start-1 5xl:col-span-4',
    COMMENTS: 'xl:col-span-12 4xl:col-span-3 4xl:col-start-7 4xl:row-start-1 5xl:col-span-4 5xl:col-start-5',
    ASIDE: 'xl:col-span-4 4xl:col-span-3 4xl:col-start-10 4xl:row-start-1 5xl:col-span-4 5xl:col-start-9',
} as const

export const POST_DETAIL_BODY_SLOT = 'post-detail-body'

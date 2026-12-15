export const HOME_COLUMN_CLASS = {
    MAIN: 'xl:col-span-8 4xl:col-span-9',
    SIDE: 'xl:col-span-4 4xl:col-span-3',
    FULL: 'xl:col-span-12',
} as const

export type HomeColumn = keyof typeof HOME_COLUMN_CLASS

export const HOME_NOTICE_LIMIT = 3
export const HOME_TAG_LIMIT = 20
export const HOME_MOBILE_POST_COUNT = 6
export const HOME_MOBILE_HIDDEN_CLASS = 'max-md:hidden'

export const HOME_TOP_MAIN_GRID_CLASS = 'grid flex-1 gap-px bg-border md:grid-cols-2 3xl:grid-cols-3 4xl:grid-cols-4 5xl:grid-cols-6'
export const HOME_INTRO_CELL_CLASS = 'bg-card only:col-span-full'
export const HOME_NOTICE_CELL_CLASS = 'flex min-w-0 flex-col bg-card 3xl:col-span-2 4xl:col-span-3 5xl:col-span-5'

export const HOME_SIDE_GRID_CLASS = 'grid gap-px bg-border md:grid-cols-2 xl:grid-cols-1 5xl:grid-cols-2'
export const HOME_SIDE_SECTION_CLASS = 'flex min-w-0 flex-col bg-card md:max-xl:last:odd:col-span-2 5xl:last:odd:col-span-2'

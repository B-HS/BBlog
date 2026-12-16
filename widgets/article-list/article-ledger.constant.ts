export const LEDGER_ROW_GRID_CLASS =
    'grid grid-cols-[auto_auto_auto_minmax(0,1fr)] items-baseline gap-x-2 gap-y-1.5 px-3.5 py-3 md:grid-cols-[--spacing(20)_--spacing(32)_minmax(0,1fr)_--spacing(12)] md:gap-x-4 md:gap-y-1 xl:grid-cols-[--spacing(20)_--spacing(32)_minmax(0,1fr)_--spacing(56)_--spacing(12)] 3xl:grid-cols-[--spacing(20)_--spacing(32)_--spacing(112)_minmax(0,1fr)_--spacing(56)_--spacing(12)]'

export const LEDGER_CELL_CLASS = {
    DATE: 'col-start-2 row-start-2 md:col-start-1 md:row-start-1',
    CATEGORY: 'col-start-1 row-start-2 min-w-0 md:col-start-2 md:row-start-1',
    TITLE: 'col-span-full row-start-1 min-w-0 md:col-span-1 md:col-start-3',
    EXCERPT: 'col-span-full row-start-3 min-w-0 md:col-span-1 md:col-start-3 md:row-start-2 3xl:col-start-4 3xl:row-start-1',
    TAGS: 'col-span-full row-start-4 min-w-0 md:col-span-1 md:col-start-3 md:row-start-3 xl:col-start-4 xl:row-span-2 xl:row-start-1 3xl:col-start-5 3xl:row-span-1',
    READING: 'col-start-3 row-start-2 md:col-start-4 md:row-start-1 md:justify-self-end xl:col-start-5 3xl:col-start-6',
} as const

export const LEDGER_ROW_TINT_CLASS = {
    HOVER: 'hover:bg-[color-mix(in_oklab,var(--sp-muted)_35%,var(--sp-card))]',
    NOTICE: 'bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]',
} as const

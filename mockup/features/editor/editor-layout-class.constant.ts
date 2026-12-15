import { SITE_SPLIT, SITE_TRACK } from '@lib/layout/site-track.constant'

export const EDITOR_LAYOUT_CLASS = {
    SHELL: 'flex flex-1 flex-col lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:flex-none lg:overflow-hidden',
    GRID: 'flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)] xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_*_2)_minmax(0,1fr)] 2xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_*_2)_minmax(0,1fr)_var(--sp-dim-context-panel-width)] 2xl:grid-rows-[minmax(0,1fr)] 4xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_*_2)_minmax(0,1fr)_minmax(0,1fr)]',
    TAB_LIST: 'lg:col-start-2 lg:row-start-1 2xl:hidden',
    WRITE_PANE:
        'min-w-0 flex-1 flex-col bg-card lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:min-h-0 lg:border-e lg:border-border 2xl:row-span-1 4xl:col-start-2',
    PREVIEW_PANE: 'min-w-0 flex-1 flex-col bg-card lg:col-start-2 lg:row-start-2 lg:min-h-0 2xl:row-start-1 4xl:col-start-3',
    SETTINGS_PANE:
        'min-w-0 flex-1 flex-col bg-card lg:col-start-2 lg:row-start-2 lg:min-h-0 2xl:col-start-3 2xl:row-start-1 2xl:border-s 2xl:border-border 4xl:col-start-1 4xl:border-s-0 4xl:border-e',
    SCROLL: 'flex min-h-0 flex-col',
    SCROLL_VIEWPORT: 'flex min-h-0 flex-1 flex-col',
    PANE_BAR: 'flex h-9 shrink-0 items-center gap-2.5 border-b border-border bg-card px-3.5',
    PANE_BAR_VISIBILITY: 'hidden 2xl:flex',
    INSPECTOR_GRID: `grid grid-cols-1 gap-px bg-border ${SITE_SPLIT.MD_RAIL_GRID} md:flex-1 md:grid-rows-[auto_1fr] md:[&>*:first-child:nth-last-child(3)]:row-span-2 lg:flex lg:flex-col lg:[&>*:last-child]:flex-1 4xl:grid`,
} as const

export const EDITOR_TOOLBAR_CELL_CLASS = {
    RAIL: 'w-9 border-e',
    NAV: 'w-10 border-e md:w-9',
    END_ICON: `${SITE_TRACK.ICON} border-s`,
    END_TEXT: `${SITE_TRACK.TEXT} border-s`,
} as const

export const EDITOR_TAB_CLASS = {
    WRITE: `${SITE_TRACK.RAIL} justify-start lg:hidden`,
    PREVIEW: 'w-20 md:w-22',
    SETTINGS: 'flex-1 justify-start max-lg:border-r-0 lg:w-22 lg:flex-none lg:justify-center',
} as const

export const EDITOR_PANE_VISIBILITY = {
    write: { write: 'flex', preview: 'hidden lg:flex', settings: 'hidden 2xl:flex' },
    preview: { write: 'hidden lg:flex', preview: 'flex', settings: 'hidden 2xl:flex' },
    settings: { write: 'hidden lg:flex', preview: 'hidden 2xl:flex', settings: 'flex' },
} as const

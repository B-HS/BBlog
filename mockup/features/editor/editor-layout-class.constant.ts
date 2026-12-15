export const EDITOR_LAYOUT_CLASS = {
    SHELL: 'flex flex-1 flex-col lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:flex-none lg:overflow-hidden',
    GRID: 'flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)] xl:grid-cols-[calc(var(--sp-dim-sidebar-width)+var(--sp-dim-bar-cell-width))_minmax(0,1fr)_var(--sp-dim-context-panel-width)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_var(--sp-dim-context-panel-width)] xl:grid-rows-[minmax(0,1fr)] 5xl:grid-cols-3',
    TAB_LIST: 'lg:col-start-2 lg:row-start-1 xl:hidden',
    WRITE_PANE: 'min-w-0 flex-1 flex-col bg-card lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:min-h-0 lg:border-e lg:border-border xl:row-span-1',
    PREVIEW_PANE: 'min-w-0 flex-1 flex-col bg-card lg:col-start-2 lg:row-start-2 lg:min-h-0 xl:row-start-1 xl:border-e xl:border-border',
    SETTINGS_PANE: 'min-w-0 flex-1 flex-col bg-card lg:col-start-2 lg:row-start-2 lg:min-h-0 xl:col-start-3 xl:row-start-1',
    SCROLL: 'flex min-h-0 flex-col',
    SCROLL_VIEWPORT: 'flex min-h-0 flex-1 flex-col',
    PANE_BAR: 'flex h-9 shrink-0 items-center gap-2.5 border-b border-border bg-card px-3.5',
} as const

export const EDITOR_PANE_VISIBILITY = {
    WRITE: { write: 'flex', preview: 'hidden lg:flex', settings: 'hidden lg:flex' },
    PREVIEW: { write: 'hidden lg:flex', preview: 'flex', settings: 'hidden xl:flex' },
    SETTINGS: { write: 'hidden xl:flex', preview: 'hidden xl:flex', settings: 'flex' },
} as const

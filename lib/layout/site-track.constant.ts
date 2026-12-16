export const SITE_TRACK = {
    RAIL: 'w-36 md:w-rail',
    NAV_CELL: 'w-10 md:w-11 xl:w-bar-cell',
    TEXT: 'w-10 sm:w-20',
    ICON: 'w-10 sm:w-11',
    LINK: 'w-20',
} as const

export const SITE_TRACK_SIZE = {
    RAIL: 'var(--sp-dim-sidebar-width)',
    CELL: 'var(--sp-dim-bar-cell-width)',
    RAIL_CELL: 'calc(var(--sp-dim-sidebar-width) + var(--sp-dim-bar-cell-width))',
    RAIL_TWO_CELLS: 'calc(var(--sp-dim-sidebar-width) + var(--sp-dim-bar-cell-width) * 2)',
    GUTTER: 'var(--sp-space-gutter)',
} as const

export const SITE_SPLIT = {
    XL_RAIL_CELL_WIDTH: 'xl:w-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width))]',
    XL_RAIL_TWO_CELLS_WIDTH: 'xl:w-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_*_2)]',
    MD_RAIL_GRID: 'md:grid-cols-[calc(var(--sp-dim-sidebar-width)_-_var(--sp-space-gutter))_minmax(0,1fr)]',
    XL_RAIL_GRID: 'xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_-_var(--sp-space-gutter))_minmax(0,1fr)]',
    XL_RAIL_CELL_GRID: 'xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_-_var(--sp-space-gutter))_minmax(0,1fr)]',
    XL_RAIL_TWO_CELLS_GRID:
        'xl:grid-cols-[calc(var(--sp-dim-sidebar-width)_+_var(--sp-dim-bar-cell-width)_*_2_-_var(--sp-space-gutter))_minmax(0,1fr)]',
} as const

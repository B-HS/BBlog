import { SITE_TRACK } from '@lib/layout/site-track.constant'

export const PAGE_BAR_END_POSITIONS = ['last', 'second-last', 'third-last'] as const

export type PageBarEndPosition = (typeof PAGE_BAR_END_POSITIONS)[number]

export const PAGE_BAR_END_CELL_TRACK = {
    'last': SITE_TRACK.TEXT,
    'second-last': SITE_TRACK.ICON,
    'third-last': SITE_TRACK.TEXT,
} as const satisfies Record<PageBarEndPosition, string>

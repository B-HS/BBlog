export const BODY_IMAGE_LAYOUT = [
    { minWidth: 1024, gutter: 344 },
    { minWidth: 640, gutter: 48 },
    { minWidth: 0, gutter: 32 },
] as const

export const BODY_IMAGE_SIZES_UNKNOWN = '(min-width: 1024px) calc(100vw - 344px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)'

export const LOG_THUMBNAIL_IMAGE_SIZES = '(min-width: 1920px) 128px, (min-width: 640px) 96px, calc((100vw - 52px) / 4)'

export const LOG_BANNER_IMAGE_SIZES = '100vw'

export const AVATAR_IMAGE_SIZE = {
    OWNER_CARD: 44,
    LOG_PROFILE: 40,
} as const

import type { OgImageVariant } from '@lib/seo/og-image-url'

type OgFrameLayout = {
    titleFontSizes: readonly number[]
    titleMaxLines: number
    excerptFontSize: number
    excerptMaxLines: number
    bodyPaddingY: number
    bodyGap: number
}

export const OG_FRAME_LAYOUT: Record<OgImageVariant, OgFrameLayout> = {
    card: { titleFontSizes: [112, 96, 84, 72, 64], titleMaxLines: 3, excerptFontSize: 26, excerptMaxLines: 2, bodyPaddingY: 44, bodyGap: 24 },
    wide: { titleFontSizes: [116, 100, 88, 76, 64], titleMaxLines: 3, excerptFontSize: 26, excerptMaxLines: 2, bodyPaddingY: 48, bodyGap: 24 },
    standard: { titleFontSizes: [128, 112, 100, 88, 76], titleMaxLines: 4, excerptFontSize: 28, excerptMaxLines: 3, bodyPaddingY: 64, bodyGap: 32 },
    square: { titleFontSizes: [144, 128, 112, 100, 88], titleMaxLines: 5, excerptFontSize: 30, excerptMaxLines: 5, bodyPaddingY: 72, bodyGap: 40 },
}

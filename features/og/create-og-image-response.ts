import 'server-only'
import { ImageResponse } from 'next/og'
import type { ReactElement } from 'react'
import { OG_FONTS } from '@features/og/og-fonts'

type OgImageSize = { width: number; height: number }

const OG_IMAGE_CACHE_CONTROL = 'public, s-maxage=3600, stale-while-revalidate=86400'

export const createOgImageResponse = (element: ReactElement, size: OgImageSize) =>
    new ImageResponse(element, {
        ...size,
        fonts: OG_FONTS,
        headers: { 'cache-control': OG_IMAGE_CACHE_CONTROL },
    })

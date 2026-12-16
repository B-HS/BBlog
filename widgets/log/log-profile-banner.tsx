import { getImageProps } from 'next/image'
import type { FC } from 'react'
import logBannerStrip from '@lib/images/log-banner-strip.jpeg'

const LOG_BANNER_MEDIA = '(min-width: 768px)'
const LOG_BANNER_HEIGHT_PX = 128
const LOG_BANNER_COVER_WIDTH_PX = Math.round((LOG_BANNER_HEIGHT_PX * logBannerStrip.width) / logBannerStrip.height)
const LOG_BANNER_SIZES = `(max-width: ${LOG_BANNER_COVER_WIDTH_PX - 1}px) ${LOG_BANNER_COVER_WIDTH_PX}px, 100vw`
const TRANSPARENT_PIXEL_SRC = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

const { props: bannerProps } = getImageProps({ src: logBannerStrip, alt: '', sizes: LOG_BANNER_SIZES })

export const LogProfileBanner: FC = () => (
    <picture className='block size-full'>
        <source media={LOG_BANNER_MEDIA} srcSet={bannerProps.srcSet} sizes={bannerProps.sizes} />
        <img
            src={TRANSPARENT_PIXEL_SRC}
            alt=''
            width={bannerProps.width}
            height={bannerProps.height}
            loading='eager'
            decoding='async'
            fetchPriority='high'
            className='block size-full object-cover object-[50%_40%]'
        />
    </picture>
)

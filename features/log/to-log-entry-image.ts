import { getImageProps } from 'next/image'
import type { MessageImage } from '@entities/message.schema'
import type { LogEntryImage } from '@features/log/log-entry.type'
import { LOG_LIGHTBOX_IMAGE_WIDTH } from '@features/log/log-feed.constant'
import { LOG_THUMBNAIL_IMAGE_SIZES } from '@lib/image/image-sizes.constant'
import { isOptimizableImageSrc } from '@lib/image/is-optimizable-image-src'

const toLightboxHeight = ({ width, height }: MessageImage) =>
    width && height ? Math.round((LOG_LIGHTBOX_IMAGE_WIDTH * height) / width) : LOG_LIGHTBOX_IMAGE_WIDTH

/**
 * Builds the thumbnail and lightbox sources of a log image.
 * Allowed hosts get optimized `srcSet` · `sizes` thumbnails and one 1920px-wide lightbox source, others stay as the original URL.
 * The local verification origin is only allowed on the server, so call this on the server for server-rendered rows.
 * @param image - image attached to a log message
 */
export const toLogEntryImage = (image: MessageImage): LogEntryImage => {
    if (!isOptimizableImageSrc(image.url)) {
        return { id: image.id, thumbnail: { src: image.url, loading: 'lazy', decoding: 'async' }, lightboxSrc: image.url }
    }

    const { props: thumbnail } = getImageProps({ src: image.url, alt: '', fill: true, sizes: LOG_THUMBNAIL_IMAGE_SIZES })
    const { props: lightbox } = getImageProps({ src: image.url, alt: '', width: LOG_LIGHTBOX_IMAGE_WIDTH, height: toLightboxHeight(image) })

    return {
        id: image.id,
        thumbnail: { src: thumbnail.src, srcSet: thumbnail.srcSet, sizes: thumbnail.sizes, loading: thumbnail.loading, decoding: thumbnail.decoding },
        lightboxSrc: lightbox.src,
    }
}

import { getImageProps, type StaticImageData } from 'next/image'

/**
 * Returns one optimized URL for a square avatar drawn at `displaySize` CSS pixels.
 * The URL is the 2x candidate, so Radix `AvatarImage` (which preloads `src` only) gets a sharp image without `srcSet`.
 * @param image - statically imported image
 * @param displaySize - rendered width and height in CSS pixels
 */
export const createAvatarImageSrc = (image: StaticImageData, displaySize: number) =>
    getImageProps({ src: image, alt: '', width: displaySize, height: displaySize }).props.src

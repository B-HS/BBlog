import type { ImageAsset } from '@entities/image.type'

const GALLERY_DIR = '/fixtures/gallery'

const GALLERY_SEEDS = [
    { name: 'isr-flow', width: 1200, height: 675, sizeBytes: 4703, createdAt: '2026-12-10T05:20:00.000Z' },
    { name: 'cookie-dynamic-route', width: 1200, height: 675, sizeBytes: 5212, createdAt: '2026-12-08T09:05:00.000Z' },
    { name: 'build-route-table', width: 1280, height: 720, sizeBytes: 3328, createdAt: '2026-12-01T02:40:00.000Z' },
    { name: 'hairline-grid', width: 1200, height: 800, sizeBytes: 4625, createdAt: '2026-11-28T11:15:00.000Z' },
    { name: 'double-border', width: 1000, height: 600, sizeBytes: 1475, createdAt: '2026-11-22T07:30:00.000Z' },
    { name: 'token-map', width: 1200, height: 900, sizeBytes: 6537, createdAt: '2026-11-15T03:50:00.000Z' },
    { name: 'upload-sequence', width: 1400, height: 700, sizeBytes: 3716, createdAt: '2026-10-30T10:10:00.000Z' },
    { name: 'layer-diagram', width: 1100, height: 800, sizeBytes: 3202, createdAt: '2026-10-12T06:00:00.000Z' },
    { name: 'toc-rail', width: 900, height: 900, sizeBytes: 2987, createdAt: '2026-09-27T08:25:00.000Z' },
] as const

export const GALLERY_IMAGE_PATHS = GALLERY_SEEDS.map((seed) => `${GALLERY_DIR}/${seed.name}.svg`)

export const IMAGE_FIXTURES: readonly ImageAsset[] = GALLERY_SEEDS.map((seed, index) => ({
    id: `00000000-0000-4000-9000-${String(index + 1).padStart(12, '0')}`,
    r2Key: `blog/${seed.name}.webp`,
    url: `${GALLERY_DIR}/${seed.name}.svg`,
    mimeType: 'image/svg+xml',
    sizeBytes: seed.sizeBytes,
    width: seed.width,
    height: seed.height,
    createdAt: seed.createdAt,
}))

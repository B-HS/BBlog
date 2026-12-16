import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import sharp from 'sharp'
import { MOCK_FIXTURE_DIR } from '../mock-api.constant'

const RASTER_QUALITY = 80
const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable'
const VECTOR_EXTENSION = '.svg'
const RASTER_EXTENSION = '.webp'

const MIME_TYPE_BY_EXTENSION: Record<string, string> = {
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
}

const rasterCache = new Map<string, Uint8Array<ArrayBuffer>>()

const resolveFixturePath = (relativePath: string) => {
    const absolute = resolve(MOCK_FIXTURE_DIR, relativePath)

    return absolute.startsWith(`${MOCK_FIXTURE_DIR}${sep}`) ? absolute : null
}

const readBytes = async (path: string) => {
    try {
        return new Uint8Array(await readFile(path))
    } catch {
        return null
    }
}

const rasterizeVector = async (rasterPath: string) => {
    const cached = rasterCache.get(rasterPath)
    if (cached) return cached

    const vector = await readBytes(rasterPath.slice(0, -RASTER_EXTENSION.length) + VECTOR_EXTENSION)
    if (!vector) return null

    const raster = new Uint8Array(await sharp(vector).webp({ quality: RASTER_QUALITY }).toBuffer())
    rasterCache.set(rasterPath, raster)

    return raster
}

export const createImageResponse = (bytes: Uint8Array<ArrayBuffer>, mimeType: string) =>
    new Response(bytes, { headers: { 'Content-Type': mimeType, 'Cache-Control': IMMUTABLE_CACHE_CONTROL } })

export const serveFixtureFile = async (relativePath: string) => {
    const path = resolveFixturePath(relativePath)
    const extension = extname(relativePath).toLowerCase()
    const mimeType = MIME_TYPE_BY_EXTENSION[extension]
    if (!path || !mimeType) return null

    const bytes = (await readBytes(path)) ?? (extension === RASTER_EXTENSION ? await rasterizeVector(path) : null)

    return bytes ? createImageResponse(bytes, mimeType) : null
}

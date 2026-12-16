import { MOCK_API_ORIGIN, MOCK_FIXTURE_PATH_PREFIX } from '../mock-api.constant'

const VECTOR_EXTENSION_PATTERN = /\.svg$/
const RASTER_EXTENSION = '.webp'
const MARKDOWN_FIXTURE_IMAGE_PATTERN = /\]\((\/fixtures\/[^\s)]+)/g

export const MOCK_RASTER_MIME_TYPE = 'image/webp'

export const MOCK_IMAGE_PUBLIC_BASE_URL = `${MOCK_API_ORIGIN}${MOCK_FIXTURE_PATH_PREFIX}`

export const toMockAssetUrl = (path: string) => `${MOCK_API_ORIGIN}${path}`

export const toRasterFixtureUrl = (path: string) => toMockAssetUrl(path.replace(VECTOR_EXTENSION_PATTERN, RASTER_EXTENSION))

export const toAbsoluteFixtureUrl = (value: string | null) => {
    if (value === null || !value.startsWith(MOCK_FIXTURE_PATH_PREFIX)) return value

    return toMockAssetUrl(value)
}

export const toRasterMarkdown = (markdown: string) =>
    markdown.replace(MARKDOWN_FIXTURE_IMAGE_PATTERN, (_match, path: string) => `](${toRasterFixtureUrl(path)}`)

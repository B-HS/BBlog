import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { requireAdminUser } from '../auth/mock-session'
import { rootBody } from '../contract/contract-target'
import { MOCK_API_ORIGIN, MOCK_FIXTURE_PATH_PREFIX, MOCK_UPLOAD_DIR_NAME, MOCK_UPLOAD_SERVER_PATH, MS_PER_MINUTE } from '../mock-api.constant'
import { createMockApiError } from '../http/mock-api-error'
import { successResult, plainResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { getMockNow } from '../state/mock-clock'
import { getMockData, updateMockData } from '../state/mock-store'

const UPLOAD_TOKEN_TTL_MS = 10 * MS_PER_MINUTE
const UPLOAD_MAX_BYTES = 10 * 1024 * 1024
const UPLOAD_EXTENSION_BY_MIME_TYPE: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
}

const listImages = ({ viewer }: MockRouteContext) => {
    requireAdminUser(viewer)
    const images = getMockData()
        .images.filter((image) => !image.isAttached)
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(({ isAttached: _isAttached, ...image }) => image)

    return successResult({ images })
}

const prepareUpload = ({ viewer }: MockRouteContext) => {
    requireAdminUser(viewer)
    const assetId = randomUUID()
    const pending = {
        assetId,
        s3Key: `${MOCK_UPLOAD_DIR_NAME}/${assetId}`,
        uploadToken: `mock-upload-${randomUUID()}`,
        expiresAt: Date.now() + UPLOAD_TOKEN_TTL_MS,
    }
    updateMockData((current) => ({ ...current, uploads: [...current.uploads, pending] }))

    return successResult({ ...pending, uploadUrl: `${MOCK_API_ORIGIN}${MOCK_UPLOAD_SERVER_PATH}` })
}

const deleteImage = ({ viewer, params }: MockRouteContext) => {
    requireAdminUser(viewer)
    const id = params.id ?? ''
    if (!getMockData().images.some((image) => image.id === id)) throw createMockApiError('NOT_FOUND')

    updateMockData((current) => ({ ...current, images: current.images.filter((image) => image.id !== id) }))

    return successResult({ id })
}

const readFormText = (form: FormData, name: string) => {
    const value = form.get(name)
    return typeof value === 'string' ? value : ''
}

const receiveUpload = async ({ request }: MockRouteContext) => {
    const form = await request.formData()
    const file = form.get('file')
    const assetId = readFormText(form, 'assetId')
    const pending = getMockData().uploads.find(
        (upload) =>
            upload.assetId === assetId && upload.s3Key === readFormText(form, 's3Key') && upload.uploadToken === readFormText(form, 'uploadToken'),
    )
    if (!pending || pending.expiresAt < Date.now() || !(file instanceof File)) throw createMockApiError('UNAUTHORIZED')

    const extension = UPLOAD_EXTENSION_BY_MIME_TYPE[file.type]
    if (!extension) throw createMockApiError('BLOG_IMAGE_INVALID_TYPE')
    if (file.size > UPLOAD_MAX_BYTES) throw createMockApiError('BLOG_IMAGE_TOO_LARGE')

    const bytes = new Uint8Array(await file.arrayBuffer())
    const metadata = await sharp(bytes).metadata()
    const r2Key = `${pending.s3Key}.${extension}`
    const path = `${MOCK_FIXTURE_PATH_PREFIX}${r2Key}`
    const url = `${MOCK_API_ORIGIN}${path}`
    const asset = {
        id: assetId,
        r2Key,
        url,
        mimeType: file.type,
        sizeBytes: file.size,
        width: metadata.width ?? null,
        height: metadata.height ?? null,
        createdAt: getMockNow().toISOString(),
        isAttached: false,
    }

    updateMockData((current) => ({
        ...current,
        uploads: current.uploads.filter((upload) => upload.assetId !== assetId),
        files: [...current.files, { path, bytes, mimeType: file.type }],
        images: [asset, ...current.images],
    }))

    return plainResult({ success: true, url })
}

export const IMAGE_ROUTES = [
    jsonRoute('GET', '/api/blog/images', [rootBody('imageListApiSchema')], listImages),
    jsonRoute('POST', '/api/blog/images/prepare', [rootBody('imagePrepareApiSchema')], prepareUpload),
    jsonRoute('DELETE', '/api/blog/images/:id', [rootBody('imageDeleteApiSchema')], deleteImage),
    jsonRoute('POST', MOCK_UPLOAD_SERVER_PATH, [rootBody('imageUploadServerResultSchema')], receiveUpload),
]

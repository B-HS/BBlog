'use client'

import { queryOptions } from '@tanstack/react-query'
import { ApiError } from '@lib/api/api-error'
import { clientFetch, sendBrowserRequest } from '@lib/api/client-fetch'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { parseApiResponse } from '@lib/api/parse-api-response'
import { QUERY_KEY } from '@lib/query/query-key'
import { imageDeleteApiSchema, imageListApiSchema, imagePrepareApiSchema, imageUploadServerResultSchema } from '@entities/image.schema'

const IMAGE_LIST_PATH = '/api/blog/images'

export const imageListQueryOptions = () =>
    queryOptions({
        queryKey: QUERY_KEY.VIEWER.IMAGES,
        queryFn: () => clientFetch(IMAGE_LIST_PATH, imageListApiSchema),
    })

export const uploadBlogImage = async (file: File) => {
    const prepared = await clientFetch(`${IMAGE_LIST_PATH}/prepare`, imagePrepareApiSchema, { method: 'POST' })

    const formData = new FormData()
    formData.append('file', file)
    formData.append('assetId', prepared.assetId)
    formData.append('s3Key', prepared.s3Key)
    formData.append('uploadToken', prepared.uploadToken)
    const uploadResponse = await sendBrowserRequest(prepared.uploadUrl, { method: 'POST', body: formData })
    await parseApiResponse(uploadResponse, imageUploadServerResultSchema)

    const images = await clientFetch(IMAGE_LIST_PATH, imageListApiSchema)
    const uploaded = images.find((image) => image.id === prepared.assetId)
    if (!uploaded) throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND)

    return uploaded
}

export const deleteBlogImage = async (id: string) => {
    await clientFetch(`${IMAGE_LIST_PATH}/${encodeURIComponent(id)}`, imageDeleteApiSchema, { method: 'DELETE' })
}

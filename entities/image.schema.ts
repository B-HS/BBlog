import { z } from 'zod'
import { countSchema, createApiDataSchema, isoDateStringSchema } from '@lib/api/api-response.schema'

export const imageAssetSchema = z.object({
    id: z.string(),
    r2Key: z.string(),
    url: z.string(),
    mimeType: z.string(),
    sizeBytes: countSchema,
    width: z.number().int().nullable(),
    height: z.number().int().nullable(),
    createdAt: isoDateStringSchema,
})

export type ImageAsset = z.infer<typeof imageAssetSchema>

export const imagePrepareResultSchema = z.object({
    assetId: z.string(),
    s3Key: z.string(),
    uploadToken: z.string(),
    uploadUrl: z.url(),
    expiresAt: z.number(),
})

export type ImagePrepareResult = z.infer<typeof imagePrepareResultSchema>

export const imageUploadServerResultSchema = z.object({ success: z.literal(true), url: z.string() })

export const imageDeleteResultSchema = z.object({ id: z.string() })

export const imageListApiSchema = createApiDataSchema(z.object({ images: z.array(imageAssetSchema) })).transform(({ images }) => images)

export const imagePrepareApiSchema = createApiDataSchema(imagePrepareResultSchema)

export const imageDeleteApiSchema = createApiDataSchema(imageDeleteResultSchema)

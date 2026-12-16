import { z } from 'zod'
import { getPostDetail } from '@entities/post'
import { createOgImageResponse } from '@features/og/create-og-image-response'
import { OgArticleCard } from '@features/og/og-article-card'
import { entityIdSchema } from '@lib/api/api-response.schema'
import { HTTP_STATUS } from '@lib/api/http-status.constant'
import { OG_IMAGE_SIZE, OG_IMAGE_VARIANTS } from '@lib/seo/og-image-url'

export const revalidate = 3600
export const generateStaticParams = () => []

const POST_ID_PATTERN = /^[1-9]\d*$/

const ogArticleParamsSchema = z.object({
    id: z.string().regex(POST_ID_PATTERN).transform(Number).pipe(entityIdSchema),
    variant: z.enum(OG_IMAGE_VARIANTS),
})

const createNotFoundResponse = () => new Response(null, { status: HTTP_STATUS.NOT_FOUND })

export const GET = async (_request: Request, { params }: RouteContext<'/og/article/[id]/[variant]'>) => {
    const parsedParams = ogArticleParamsSchema.safeParse(await params)
    if (!parsedParams.success) return createNotFoundResponse()

    const detail = await getPostDetail(parsedParams.data.id)
    if (!detail || detail.post.status !== 'published' || detail.post.isHide) return createNotFoundResponse()

    const { variant } = parsedParams.data

    return createOgImageResponse(<OgArticleCard post={detail.post} variant={variant} />, OG_IMAGE_SIZE[variant])
}

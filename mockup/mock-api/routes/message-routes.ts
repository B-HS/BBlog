import { randomUUID } from 'node:crypto'
import { requireAdminUser } from '../auth/mock-session'
import { rootBody } from '../contract/contract-target'
import { createMockApiError } from '../http/mock-api-error'
import { successResult } from '../http/mock-result'
import { jsonRoute, type MockRouteContext } from '../http/mock-route'
import { parseInput, readJsonBody, readQuery } from '../http/request-input'
import { messageCreateSchema, messageListQuerySchema } from '../http/request-schema'
import { getMockNow, truncateToSecond } from '../state/mock-clock'
import { getMockData, updateMockData } from '../state/mock-store'

const listMessages = ({ url, params }: MockRouteContext) => {
    const { page, size } = parseInput(messageListQuerySchema, readQuery(url))
    const messages = getMockData()
        .messages.filter((message) => message.userId === params.userId)
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
    const totalPages = Math.ceil(messages.length / size)
    const start = (page - 1) * size

    return successResult({
        content: messages.slice(start, start + size),
        totalElements: messages.length,
        totalPages,
        prev: page > 1 ? page - 1 : null,
        next: page < totalPages ? page + 1 : null,
    })
}

const createMessage = async ({ viewer, request }: MockRouteContext) => {
    const user = requireAdminUser(viewer)
    const input = parseInput(messageCreateSchema, await readJsonBody(request))
    const attachable = getMockData().images.filter((image) => !image.isAttached && input.imageIds.includes(image.id))
    const now = truncateToSecond(getMockNow()).toISOString()
    const message = {
        id: randomUUID(),
        userId: user.id,
        body: input.body,
        replyToId: null,
        retweetOfId: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        images: input.imageIds.flatMap((imageId) => {
            const image = attachable.find((item) => item.id === imageId)
            return image ? [{ id: image.id, url: image.url, mimeType: image.mimeType, width: image.width, height: image.height }] : []
        }),
        user: { id: user.id, name: user.name, image: user.image },
    }

    updateMockData((current) => ({
        ...current,
        messages: [message, ...current.messages],
        images: current.images.map((image) => (input.imageIds.includes(image.id) ? { ...image, isAttached: true } : image)),
    }))

    return successResult({ id: message.id })
}

const deleteMessage = ({ viewer, params }: MockRouteContext) => {
    const user = requireAdminUser(viewer)
    const messageId = params.id ?? ''
    const message = getMockData().messages.find((item) => item.id === messageId)
    if (!message || message.userId !== user.id) throw createMockApiError('NOT_FOUND')

    updateMockData((current) => ({ ...current, messages: current.messages.filter((item) => item.id !== messageId) }))

    return successResult({ success: true, id: messageId })
}

export const MESSAGE_ROUTES = [
    jsonRoute('GET', '/api/blog/messages/user/:userId', [rootBody('messagePageApiSchema')], listMessages),
    jsonRoute('POST', '/api/blog/messages', [rootBody('messageCreateApiSchema')], createMessage),
    jsonRoute('DELETE', '/api/blog/messages/:id', [rootBody('messageDeleteApiSchema')], deleteMessage),
]

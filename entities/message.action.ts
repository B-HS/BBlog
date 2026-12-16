'use server'

import { z } from 'zod'
import { runViewerAction } from '@lib/api/run-viewer-action'
import { CACHE_TAG } from '@lib/cache/cache-tag'
import {
    messageCreateApiSchema,
    messageCreateRequestSchema,
    messageDeleteApiSchema,
    messageIdSchema,
    type MessageCreateRequest,
} from '@entities/message.schema'

const messageTargetSchema = z.object({ messageId: messageIdSchema })

export const createMessageAction = async (input: MessageCreateRequest) =>
    runViewerAction({
        input,
        inputSchema: messageCreateRequestSchema,
        request: (body) => ({ method: 'POST', path: '/api/blog/messages', body }),
        responseSchema: messageCreateApiSchema,
        invalidate: () => [CACHE_TAG.LOGS],
    })

export const deleteMessageAction = async (messageId: string) =>
    runViewerAction({
        input: { messageId },
        inputSchema: messageTargetSchema,
        request: (parsed) => ({ method: 'DELETE', path: `/api/blog/messages/${parsed.messageId}` }),
        responseSchema: messageDeleteApiSchema,
        invalidate: () => [CACHE_TAG.LOGS],
    })

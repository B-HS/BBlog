import type { MessageRecord } from '@entities/message.type'
import type { LogEntry } from '@features/log/log-entry.type'
import { formatDateTime } from '@lib/format/date'

export const toLogEntry = (message: MessageRecord): LogEntry => ({
    id: message.id,
    authorName: message.user.name,
    createdAt: message.createdAt,
    createdAtLabel: formatDateTime(message.createdAt),
    body: message.body,
    images: message.images.map(({ id, url, width, height }) => ({ id, url, width, height })),
})

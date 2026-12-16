import type { MessageRecord } from '@entities/message.schema'
import type { LogEntry } from '@features/log/log-entry.type'
import { toLogEntryImage } from '@features/log/to-log-entry-image'
import { formatDateTime, formatKstIso } from '@lib/format/date'

export const toLogEntry = (message: MessageRecord): LogEntry => ({
    id: message.id,
    authorName: message.user.name,
    createdAt: message.createdAt,
    dateTime: formatKstIso(message.createdAt),
    createdAtLabel: formatDateTime(message.createdAt),
    body: message.body,
    images: message.images.map(toLogEntryImage),
})

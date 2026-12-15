import { OLDER_MESSAGE_FIXTURES } from '@entities/message-older.fixture'
import { RECENT_MESSAGE_FIXTURES } from '@entities/message.fixture'

export const MESSAGE_FIXTURES = [...RECENT_MESSAGE_FIXTURES, ...OLDER_MESSAGE_FIXTURES].toSorted(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
)

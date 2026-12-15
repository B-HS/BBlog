import { MESSAGE_FIXTURES } from '@entities/message-all.fixture'
import { MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import type { MessagePage } from '@entities/message.type'
import { OWNER_USER_ID } from '@lib/constants'
import type { MockState } from '@lib/mock/variant.constant'

export const queryMessagePage = (userId: string, page: number, size: number, state: MockState): MessagePage => {
    const source = state === 'empty' || userId !== OWNER_USER_ID ? [] : MESSAGE_FIXTURES
    const safePage = Math.max(1, page)
    const safeSize = size > 0 ? size : MESSAGE_PAGE_SIZE
    const totalPages = Math.ceil(source.length / safeSize)
    const start = (safePage - 1) * safeSize

    return {
        content: source.slice(start, start + safeSize),
        totalElements: source.length,
        totalPages,
        prev: safePage > 1 ? safePage - 1 : null,
        next: safePage < totalPages ? safePage + 1 : null,
    }
}

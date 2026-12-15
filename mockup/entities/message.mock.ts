import { MESSAGE_PAGE_SIZE } from '@entities/message.constant'
import { queryMessagePage } from '@entities/message.logic'
import { getMockVariant } from '@lib/mock/variant'

export const getMessagesByUserId = async (userId: string, page = 1, size = MESSAGE_PAGE_SIZE) => {
    const { state } = await getMockVariant()

    return queryMessagePage(userId, page, size, state)
}

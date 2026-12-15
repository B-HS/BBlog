import { SESSION_BY_VIEWER } from '@entities/session.fixture'
import type { Session } from '@entities/session.type'
import { getMockVariant } from '@lib/mock/variant'

export const getSession = async (): Promise<Session> => {
    const { viewer } = await getMockVariant()

    return SESSION_BY_VIEWER[viewer]
}

import { MOCK_QUERY_KEY } from '@lib/mock/variant.constant'

const MOCK_QUERY_KEYS = Object.values(MOCK_QUERY_KEY)

export const removeMockQuery = (searchParams: Pick<URLSearchParams, 'toString'>) => {
    const query = new URLSearchParams(searchParams.toString())
    MOCK_QUERY_KEYS.forEach((key) => query.delete(key))

    return query
}

const LOGIN_PATH = '/login'
const HOME_PATH = '/'
const NEXT_QUERY_KEY = 'next'

export const buildLoginPath = (nextPath: string) => {
    if (nextPath === HOME_PATH) return LOGIN_PATH

    return `${LOGIN_PATH}?${new URLSearchParams({ [NEXT_QUERY_KEY]: nextPath })}`
}

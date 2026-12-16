export type ApiRequestInit = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: unknown
    query?: URLSearchParams
}

export const createRequestInit = ({ method = 'GET', body }: Omit<ApiRequestInit, 'query'>) => {
    const headers = new Headers({ Accept: 'application/json' })
    if (body === undefined) return { method, headers }

    headers.set('Content-Type', 'application/json')
    return { method, headers, body: JSON.stringify(body) }
}

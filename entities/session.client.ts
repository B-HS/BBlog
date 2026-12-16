'use client'

import { queryOptions, useQuery, type QueryClient } from '@tanstack/react-query'
import type { useRouter } from 'next/navigation'
import { ApiError } from '@lib/api/api-error'
import { authClient } from '@lib/auth/auth-client'
import { parseSessionOrNull } from '@lib/auth/session.schema'
import { QUERY_KEY } from '@lib/query/query-key'

const SESSION_STALE_TIME_MS = 5 * 60 * 1000
const SIGN_IN_PROVIDER = 'github'
const LOGIN_PATH = '/login'

const toSameOriginUrl = (callbackURL: string) => {
    const { origin } = window.location

    try {
        const url = new URL(callbackURL, origin)
        if (url.origin !== origin) return origin

        return url.href
    } catch {
        return origin
    }
}

export const sessionQueryOptions = () =>
    queryOptions({
        queryKey: QUERY_KEY.SESSION,
        queryFn: async () => {
            const { data, error } = await authClient.getSession()
            if (error) throw new ApiError('INTERNAL_ERROR', error.status)

            return parseSessionOrNull(data)
        },
        staleTime: SESSION_STALE_TIME_MS,
        refetchOnWindowFocus: true,
    })

export const useSession = () => useQuery(sessionQueryOptions())

export const signInWithGithub = async (callbackURL: string) => {
    const callback = new URL(toSameOriginUrl(callbackURL))
    const nextPath = `${callback.pathname}${callback.search}${callback.hash}`
    const errorCallbackURL = toSameOriginUrl(`${LOGIN_PATH}?next=${encodeURIComponent(nextPath)}`)
    const { error } = await authClient.signIn.social({ provider: SIGN_IN_PROVIDER, callbackURL: callback.href, errorCallbackURL })
    if (error) throw new ApiError('INTERNAL_ERROR', error.status)
}

export const signOutAndRefresh = async (queryClient: QueryClient, router: Pick<ReturnType<typeof useRouter>, 'refresh'>) => {
    const { error } = await authClient.signOut()
    if (error) throw new ApiError('INTERNAL_ERROR', error.status)

    queryClient.removeQueries({ queryKey: QUERY_KEY.VIEWER.ALL })
    await queryClient.invalidateQueries({ queryKey: QUERY_KEY.SESSION })
    router.refresh()
}

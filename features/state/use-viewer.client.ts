'use client'

import { useSyncExternalStore } from 'react'
import { useQuery } from '@tanstack/react-query'
import { sessionQueryOptions } from '@entities/session.client'

const ADMIN_ROLE = 'admin'
const SESSION_RETRY_COUNT = 1

const subscribeToNothing = () => () => undefined

/**
 * Reads who is looking at the page from the shared session query.
 * `pending` means the first session request has not answered yet, or React is still hydrating server HTML, so islands
 * draw a same-size placeholder. A Suspense boundary can hydrate after the session request has answered, and an island
 * that rendered the answer during hydration would not match the viewer-independent server HTML.
 * A failed session request counts as `guest` right away and is retried once, so a down API neither leaves islands
 * stuck on placeholders nor keeps sending requests.
 */
export const useViewer = () => {
    const { data: session, isError, failureCount } = useQuery({ ...sessionQueryOptions(), retry: SESSION_RETRY_COUNT })
    const isHydrated = useSyncExternalStore(
        subscribeToNothing,
        () => true,
        () => false,
    )

    if (!isHydrated) return { status: 'pending', user: null } as const
    if (session) return { status: session.user.role === ADMIN_ROLE ? 'admin' : 'user', user: session.user } as const
    if (session === null || isError || failureCount > 0) return { status: 'guest', user: null } as const

    return { status: 'pending', user: null } as const
}

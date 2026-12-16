'use client'

import { useQuery } from '@tanstack/react-query'
import { sessionQueryOptions } from '@entities/session.client'

const ADMIN_ROLE = 'admin'
const SESSION_RETRY_COUNT = 1

/**
 * Reads who is looking at the page from the shared session query.
 * `pending` means the first session request has not answered yet, so islands draw a same-size placeholder.
 * A failed session request counts as `guest` right away and is retried once, so a down API neither leaves islands
 * stuck on placeholders nor keeps sending requests.
 */
export const useViewer = () => {
    const { data: session, isError, failureCount } = useQuery({ ...sessionQueryOptions(), retry: SESSION_RETRY_COUNT })

    if (session) return { status: session.user.role === ADMIN_ROLE ? 'admin' : 'user', user: session.user } as const
    if (session === null || isError || failureCount > 0) return { status: 'guest', user: null } as const

    return { status: 'pending', user: null } as const
}

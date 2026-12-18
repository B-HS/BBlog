import 'server-only'
import { cookies } from 'next/headers'
import { unstable_rethrow } from 'next/navigation'
import { cache } from 'react'
import { requestAsViewer } from '@lib/api/viewer-fetch'
import { parseSessionOrNull } from '@lib/auth/session.schema'

const SESSION_PATH = '/api/auth/get-session'

const SESSION_COOKIE_NAME = 'better-auth.session_token'

export const getServerSession = cache(async () => {
    const cookieStore = await cookies()
    const hasSessionCookie = cookieStore.getAll().some((cookie) => cookie.name.endsWith(SESSION_COOKIE_NAME))
    if (!hasSessionCookie) return null

    try {
        const response = await requestAsViewer(SESSION_PATH)
        if (!response.ok) return null

        return parseSessionOrNull(await response.json())
    } catch (error) {
        unstable_rethrow(error)
        return null
    }
})

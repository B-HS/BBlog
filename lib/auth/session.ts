import 'server-only'
import { cookies } from 'next/headers'
import { unstable_rethrow } from 'next/navigation'
import { cache } from 'react'
import { requestAsViewer } from '@lib/api/viewer-fetch'
import { parseSessionOrNull } from '@lib/auth/session.schema'

const SESSION_PATH = '/api/auth/get-session'

export const getServerSession = cache(async () => {
    const cookieStore = await cookies()
    if (cookieStore.getAll().length === 0) return null

    try {
        const response = await requestAsViewer(SESSION_PATH)
        if (!response.ok) return null

        return parseSessionOrNull(await response.json())
    } catch (error) {
        unstable_rethrow(error)
        return null
    }
})

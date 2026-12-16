import 'server-only'
import { notFound } from 'next/navigation'
import { getServerSession } from '@lib/auth/session'

const ADMIN_ROLE = 'admin'

/**
 * Ends the request with 404 unless the visitor is an admin.
 * Layouts and pages render in parallel, so every editor segment that reads admin data calls this before fetching.
 */
export const requireEditorAdmin = async () => {
    const session = await getServerSession()
    if (session?.user.role !== ADMIN_ROLE) notFound()
}

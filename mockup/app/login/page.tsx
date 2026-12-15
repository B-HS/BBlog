import type { Metadata } from 'next'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { getHomeStats } from '@entities/home.mock'
import { getPostList } from '@entities/post.mock'
import { getSession } from '@entities/session.mock'
import { resolveNextPath } from '@features/login/resolve-next-path'
import { getMockVariant } from '@lib/mock/variant'
import { LoginScreen } from '@widgets/login/login-screen'

export const metadata: Metadata = { title: '로그인' }

const RECENT_POST_LIMIT = 3

type LoginPageProps = { searchParams: Promise<{ next?: string | string[] }> }

const LoginPage = async ({ searchParams }: LoginPageProps) => {
    const { next } = await searchParams
    const { state } = await getMockVariant()
    const [session, stats, recent] = await Promise.all([
        getSession(),
        getHomeStats(),
        getPostList({ limit: RECENT_POST_LIMIT, isPublished: true, isHide: false, view: 'summary' }),
    ])

    return (
        <main className='flex flex-1 flex-col'>
            <LoginScreen
                user={session?.user ?? null}
                nextPath={resolveNextPath(next)}
                isError={state === 'error'}
                stats={stats}
                recentPosts={recent.data}
            />
            <GoToTopRail />
        </main>
    )
}

export default LoginPage

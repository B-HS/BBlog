import type { Metadata } from 'next'
import { GoToTopRail } from '@sharpening/shadcn/components/go-to-top'
import { getHomeStats } from '@entities/home'
import { getPostList } from '@entities/post'
import { resolveNextPath } from '@features/login/resolve-next-path'
import { getServerSession } from '@lib/auth/session'
import { SiteMain } from '@lib/layout/site-main'
import { LOGIN_RECENT_LIMIT } from '@widgets/login/login-recent-reveal.constant'
import { LoginScreen } from '@widgets/login/login-screen'

export const metadata: Metadata = { title: '로그인', robots: { index: false, follow: false } }

type LoginPageProps = { searchParams: Promise<{ next?: string | string[]; error?: string | string[] }> }

const LoginPage = async ({ searchParams }: LoginPageProps) => {
    const { next, error } = await searchParams
    const [session, stats, recent] = await Promise.all([getServerSession(), getHomeStats(), getPostList({ limit: LOGIN_RECENT_LIMIT })])

    return (
        <>
            <SiteMain>
                <LoginScreen
                    user={session?.user ?? null}
                    nextPath={resolveNextPath(next)}
                    isError={Boolean(error)}
                    stats={stats}
                    recentPosts={recent.data}
                />
            </SiteMain>
            <GoToTopRail />
        </>
    )
}

export default LoginPage

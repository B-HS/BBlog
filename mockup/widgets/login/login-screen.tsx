import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { HomeStats } from '@entities/home.type'
import type { PostListItem } from '@entities/post.type'
import type { SessionUser } from '@entities/session.type'
import { LoginAboutPanel } from '@widgets/login/login-about-panel'
import { LoginAuthPanel } from '@widgets/login/login-auth-panel'
import { LoginRecentPanel } from '@widgets/login/login-recent-panel'

type LoginScreenProps = {
    user: SessionUser | null
    nextPath: string
    isError: boolean
    stats: HomeStats
    recentPosts: readonly PostListItem[]
}

export const LoginScreen: FC<LoginScreenProps> = ({ user, nextPath, isError, stats, recentPosts }) => {
    const hasRecentPosts = recentPosts.length > 0

    return (
        <div
            data-slot='login-grid'
            className={cn('grid grid-cols-1 gap-px border-b border-border bg-border lg:grid-cols-2', hasRecentPosts && '2xl:grid-cols-3')}>
            <LoginAuthPanel user={user} nextPath={nextPath} isError={isError} />
            <LoginAboutPanel stats={stats} />
            {hasRecentPosts ? <LoginRecentPanel posts={recentPosts} /> : null}
        </div>
    )
}

import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { HomeStats } from '@entities/home.type'
import type { PostListItem } from '@entities/post.type'
import type { SessionUser } from '@entities/session.type'
import { CountText } from '@features/state/count-text'
import { SITE_SPLIT } from '@lib/layout/site-track.constant'
import { LoginAboutPanel } from '@widgets/login/login-about-panel'
import { LoginAuthPanel } from '@widgets/login/login-auth-panel'
import { LOGIN_STAT_ITEMS } from '@widgets/login/login-benefits.constant'
import { LoginFactList } from '@widgets/login/login-fact-list'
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
            className={cn('flex flex-1 flex-col gap-px bg-border md:grid', SITE_SPLIT.MD_RAIL_GRID, SITE_SPLIT.XL_RAIL_CELL_GRID)}>
            <LoginAuthPanel user={user} nextPath={nextPath} isError={isError} />
            <div data-slot='login-side' className='flex min-w-0 flex-1 flex-col bg-card'>
                <LoginAboutPanel className={hasRecentPosts ? undefined : 'flex-1'} />
                {hasRecentPosts ? <LoginRecentPanel posts={recentPosts} className='flex-1' /> : null}
                <LoginFactList
                    items={LOGIN_STAT_ITEMS.map((item) => ({
                        id: item.id,
                        label: item.label,
                        value: <CountText value={stats[item.key]} unit={item.unit} className='text-xs leading-normal font-semibold' />,
                    }))}
                />
            </div>
        </div>
    )
}

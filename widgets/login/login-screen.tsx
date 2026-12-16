import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { SessionUser } from '@lib/auth/session.schema'
import type { getHomeStats } from '@entities/home'
import type { PostListItem } from '@entities/post.schema'
import { CountText } from '@features/state/count-text'
import { SITE_SPLIT } from '@lib/layout/site-track.constant'
import { LoginAboutPanel } from '@widgets/login/login-about-panel'
import { LoginAuthPanel } from '@widgets/login/login-auth-panel'
import { LoginBenefitList } from '@widgets/login/login-benefit-list'
import { LOGIN_FACTS, LOGIN_STAT_ITEMS } from '@widgets/login/login-benefits.constant'
import { LoginFactList } from '@widgets/login/login-fact-list'
import { LoginRecentPanel } from '@widgets/login/login-recent-panel'

type LoginScreenProps = {
    user: SessionUser | null
    nextPath: string
    isError: boolean
    stats: Awaited<ReturnType<typeof getHomeStats>>
    recentPosts: readonly PostListItem[]
}

export const LoginScreen: FC<LoginScreenProps> = ({ user, nextPath, isError, stats, recentPosts }) => (
    <div
        data-slot='login-grid'
        className={cn('flex flex-1 flex-col gap-px bg-border md:grid', SITE_SPLIT.MD_RAIL_GRID, SITE_SPLIT.XL_RAIL_CELL_GRID)}>
        <div data-slot='login-main' className='flex min-w-0 flex-col justify-between bg-card'>
            <div>
                <LoginAuthPanel user={user} nextPath={nextPath} isError={isError} />
                <LoginBenefitList />
                <LoginAboutPanel />
            </div>
            <LoginFactList items={LOGIN_FACTS} />
        </div>
        <div data-slot='login-side' className='flex min-w-0 flex-1 flex-col bg-card'>
            <LoginRecentPanel posts={recentPosts} className='flex-1' />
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

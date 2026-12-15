import type { FC } from 'react'
import { Item } from '@sharpening/shadcn/components/item'
import { BLOG_NAME, BLOG_TAGLINE } from '@entities/owner.constant'
import type { HomeStats } from '@entities/home.type'
import { CountText } from '@features/state/count-text'
import { LOGIN_BENEFITS, LOGIN_INTRO_TEXT } from '@widgets/login/login-benefits.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'login-about-title'
const BENEFITS_TITLE_ID = 'login-benefits-title'

const STAT_ITEMS = [
    { id: 'posts', label: 'POSTS', unit: '편', key: 'postCount' },
    { id: 'logs', label: 'LOGS', unit: '개', key: 'logCount' },
    { id: 'topics', label: 'TOPICS', unit: '개', key: 'topicCount' },
] as const

type LoginAboutPanelProps = { stats: HomeStats }

export const LoginAboutPanel: FC<LoginAboutPanelProps> = ({ stats }) => (
    <section data-slot='login-about' aria-labelledby={TITLE_ID} className='flex min-w-0 flex-col justify-between bg-card'>
        <div>
            <SectionBar eyebrow='ABOUT' title={BLOG_NAME} titleId={TITLE_ID} />
            <div className='flex flex-col gap-1.5 px-3.5 py-5 sm:py-6'>
                <p className='text-sm font-semibold text-foreground'>{BLOG_TAGLINE}</p>
                <p className='max-w-md text-xs leading-relaxed text-muted-foreground'>{LOGIN_INTRO_TEXT}</p>
            </div>
            <section aria-labelledby={BENEFITS_TITLE_ID} className='border-t border-border'>
                <SectionBar eyebrow='WITH LOGIN' title='로그인하면' titleId={BENEFITS_TITLE_ID} headingTag='h3' />
                <ul>
                    {LOGIN_BENEFITS.map((benefit, index) => (
                        <li key={benefit.id} className='border-b border-border last:border-b-0'>
                            <Item
                                title={benefit.title}
                                description={benefit.description}
                                leading={
                                    <span className='font-mono text-2xs text-muted-foreground tabular-nums'>
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                }
                                className='border-b-0 px-3.5 py-2.5'
                            />
                        </li>
                    ))}
                </ul>
            </section>
        </div>
        <dl className='grid grid-cols-3 border-t border-border bg-muted/20'>
            {STAT_ITEMS.map((item) => (
                <div key={item.id} className='flex min-w-0 flex-col gap-0.5 border-s border-border px-3.5 py-2.5 first:border-s-0'>
                    <dt className='sp-eyebrow truncate'>{item.label}</dt>
                    <dd className='text-xs leading-normal'>
                        <CountText value={stats[item.key]} unit={item.unit} className='text-xs leading-normal font-semibold' />
                    </dd>
                </div>
            ))}
        </dl>
    </section>
)

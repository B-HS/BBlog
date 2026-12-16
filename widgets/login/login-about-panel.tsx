import type { FC } from 'react'
import { BLOG_NAME, BLOG_TAGLINE } from '@entities/owner.constant'
import { LOGIN_INTRO_TEXT } from '@widgets/login/login-benefits.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'login-about-title'

export const LoginAboutPanel: FC = () => (
    <section data-slot='login-about' aria-labelledby={TITLE_ID} className='flex min-w-0 flex-col border-t border-border bg-card'>
        <SectionBar eyebrow='ABOUT' title={BLOG_NAME} titleId={TITLE_ID} />
        <div className='flex flex-col gap-1.5 px-3.5 py-4 break-keep'>
            <p className='text-sm font-semibold text-foreground'>{BLOG_TAGLINE}</p>
            <p className='text-xs leading-relaxed text-muted-foreground'>{LOGIN_INTRO_TEXT}</p>
        </div>
    </section>
)

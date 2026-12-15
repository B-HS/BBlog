import type { FC } from 'react'
import { cn } from '@sharpening/shadcn/lib/cn'
import { BLOG_NAME, BLOG_TAGLINE } from '@entities/owner.constant'
import { LOGIN_INTRO_TEXT } from '@widgets/login/login-benefits.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'login-about-title'

type LoginAboutPanelProps = { className?: string }

export const LoginAboutPanel: FC<LoginAboutPanelProps> = ({ className }) => (
    <section data-slot='login-about' aria-labelledby={TITLE_ID} className={cn('flex min-w-0 flex-col bg-card', className)}>
        <SectionBar eyebrow='ABOUT' title={BLOG_NAME} titleId={TITLE_ID} />
        <div className='flex flex-col gap-1.5 px-3.5 py-5 sm:py-6'>
            <p className='text-sm font-semibold text-foreground'>{BLOG_TAGLINE}</p>
            <p className='text-xs leading-relaxed text-muted-foreground'>{LOGIN_INTRO_TEXT}</p>
        </div>
    </section>
)

import type { FC } from 'react'
import { Item } from '@sharpening/shadcn/components/item'
import { LOGIN_BENEFITS } from '@widgets/login/login-benefits.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

const TITLE_ID = 'login-benefits-title'
const ORDER_DIGITS = 2

export const LoginBenefitList: FC = () => (
    <section data-slot='login-benefits' aria-labelledby={TITLE_ID} className='border-t border-border'>
        <SectionBar eyebrow='WITH LOGIN' title='로그인하면' titleId={TITLE_ID} />
        <ul>
            {LOGIN_BENEFITS.map((benefit, index) => (
                <li key={benefit.id} className='border-b border-border last:border-b-0'>
                    <Item
                        title={benefit.title}
                        description={benefit.description}
                        leading={
                            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>
                                {String(index + 1).padStart(ORDER_DIGITS, '0')}
                            </span>
                        }
                        className='border-b-0 px-3.5 py-2.5'
                    />
                </li>
            ))}
        </ul>
    </section>
)

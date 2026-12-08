'use client'

import { useSession } from '@entities/auth.client'
import { authClient } from '@lib/auth/auth-client'
import { Button } from '@sharpening/shadcn/components/button'
import { User } from 'better-auth'
import { LogOut, Pencil } from 'lucide-react'
import Link from 'next/link'
import { FC, Fragment } from 'react'

export const AuthenticatedNavs: FC = () => {
    const { data: session } = useSession()
    const user = session?.user as (User & { role: string }) | undefined
    const signOut = () => authClient.signOut()

    return (
        user?.role === 'admin' && (
            <Fragment>
                <Button variant='ghost' size='bar-icon' className='border-s border-border' onClick={signOut} aria-label='로그아웃'>
                    <LogOut />
                </Button>
                <Button asChild variant='ghost' size='bar-icon' className='border-s border-border'>
                    <Link href='/write' aria-label='글쓰기'>
                        <Pencil />
                    </Link>
                </Button>
            </Fragment>
        )
    )
}

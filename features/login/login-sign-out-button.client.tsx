'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { useTransition, type FC } from 'react'
import { toast } from 'sonner'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { signOutAndRefresh } from '@entities/session.client'

const SIGN_OUT_FAILED_MESSAGE = '로그아웃하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'

export const LoginSignOutButton: FC = () => {
    const [isPending, startTransition] = useTransition()

    const router = useRouter()
    const queryClient = useQueryClient()

    const handleSignOut = () =>
        startTransition(async () => {
            try {
                await signOutAndRefresh(queryClient, router)
            } catch {
                toast.error(SIGN_OUT_FAILED_MESSAGE)
            }
        })

    return (
        <Button type='button' variant='outline' size='lg' data-slot='login-logout' disabled={isPending} onClick={handleSignOut}>
            {isPending ? <Spinner label='로그아웃하는 중' /> : <LogOut aria-hidden='true' />}
            로그아웃
        </Button>
    )
}

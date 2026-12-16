'use client'

import { useRouter } from 'next/navigation'
import { RotateCw } from 'lucide-react'
import { useTransition, type FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'

type RetryButtonProps = {
    onRetry?: () => void
    label?: string
}

export const RetryButton: FC<RetryButtonProps> = ({ onRetry, label = '다시 시도' }) => {
    const [isPending, startTransition] = useTransition()

    const router = useRouter()

    return (
        <Button type='button' variant='outline' size='sm' disabled={isPending} onClick={() => startTransition(onRetry ?? (() => router.refresh()))}>
            {isPending ? <Spinner label='다시 불러오는 중' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
            {label}
        </Button>
    )
}

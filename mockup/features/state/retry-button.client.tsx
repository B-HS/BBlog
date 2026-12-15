'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { RotateCw } from 'lucide-react'
import { useTransition, type FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { MOCK_QUERY_KEY } from '@lib/mock/variant.constant'

type RetryButtonProps = {
    onRetry?: () => void
    label?: string
}

export const RetryButton: FC<RetryButtonProps> = ({ onRetry, label = '다시 시도' }) => {
    const [isPending, startTransition] = useTransition()

    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const handleRetry = () => {
        if (onRetry) {
            startTransition(onRetry)
            return
        }

        const query = new URLSearchParams(searchParams.toString())
        query.delete(MOCK_QUERY_KEY.STATE)
        startTransition(() => router.replace(query.size > 0 ? `${pathname}?${query}` : pathname))
    }

    return (
        <Button type='button' variant='outline' size='sm' disabled={isPending} onClick={handleRetry}>
            {isPending ? <Spinner label='다시 불러오는 중' className='size-3.5' /> : <RotateCw aria-hidden='true' />}
            {label}
        </Button>
    )
}

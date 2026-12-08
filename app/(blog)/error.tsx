'use client'

import { PageBar } from '@features/common/page-bar'
import { Alert, AlertDescription, AlertTitle } from '@sharpening/shadcn/components/alert'
import { Button } from '@sharpening/shadcn/components/button'
import type { ErrorInfo } from 'next/error'
import { FC } from 'react'

const BlogError: FC<Pick<ErrorInfo, 'retry'>> = ({ retry }) => {
    return (
        <div className='flex min-h-0 flex-1 flex-col'>
            <PageBar label='ERROR' title='페이지를 불러오지 못했습니다' />
            <div className='border-b border-border bg-card p-4'>
                <Alert variant='destructive'>
                    <AlertTitle>요청을 처리하지 못했습니다</AlertTitle>
                    <AlertDescription>잠시 뒤 다시 시도해 주세요.</AlertDescription>
                    <div className='mt-2'>
                        <Button variant='outline' size='xs' onClick={() => retry()}>
                            다시 시도
                        </Button>
                    </div>
                </Alert>
            </div>
        </div>
    )
}

export default BlogError

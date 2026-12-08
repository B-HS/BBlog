'use client'

import { Paginator } from '@sharpening/shadcn/components/paginator'
import { useRouter, useSearchParams } from 'next/navigation'
import { FC } from 'react'

type ArticlePaginatorProps = {
    currentPage: number
    totalPages: number
    total: number
}

const ARTICLE_PAGE_SIZE = 12

export const ArticlePaginator: FC<ArticlePaginatorProps> = ({ currentPage, totalPages, total }) => {
    const router = useRouter()
    const searchParams = useSearchParams()

    const getHref = (page: number) => {
        const params = new URLSearchParams(searchParams)
        const offset = (page - 1) * ARTICLE_PAGE_SIZE
        if (offset > 0) {
            params.set('offset', String(offset))
        } else {
            params.delete('offset')
        }
        return `/article?${params.toString()}`
    }

    const handlePageChange = (page: number) => router.push(getHref(page))

    if (totalPages <= 1) {
        return null
    }

    return (
        <div className='flex min-h-9 flex-wrap items-stretch justify-between gap-2 border-t border-border bg-card ps-4 pe-0'>
            <span className='flex items-center gap-1 py-1 text-2xs leading-none text-muted-foreground'>
                총 <span className='font-mono tabular-nums'>{total}</span>편 ·
                <span className='font-mono tabular-nums'>
                    {currentPage} / {totalPages}
                </span>
                페이지
            </span>
            <Paginator
                currentPage={currentPage}
                totalPages={totalPages}
                variant='flush'
                windowSize={3}
                hasEdgeButtons={false}
                getHref={getHref}
                onPageChange={handlePageChange}
                className='ms-auto h-9'
            />
        </div>
    )
}

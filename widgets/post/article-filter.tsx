'use client'

import { ArticleFilter as SharpeningArticleFilter } from '@sharpening/shadcn/components/article-filter'
import { useRouter, useSearchParams } from 'next/navigation'
import { FC, useState } from 'react'

type ArticleFilterProps = {
    categoryList: { categoryId: number; category: string }[]
}

export const ArticleFilter: FC<ArticleFilterProps> = ({ categoryList }) => {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [keyword, setKeyword] = useState(searchParams.get('keyword') ?? '')

    const handleCategoryChange = (categoryId: string | null) => {
        const params = new URLSearchParams(searchParams)
        if (categoryId === null) {
            params.delete('categoryId')
        } else {
            params.set('categoryId', categoryId)
        }
        params.delete('offset')
        router.push(`/article?${params.toString()}`)
    }

    const handleSearch = (trimmedKeyword: string) => {
        const params = new URLSearchParams(searchParams)
        if (trimmedKeyword) {
            params.set('keyword', trimmedKeyword)
        } else {
            params.delete('keyword')
        }
        params.delete('offset')
        router.push(`/article?${params.toString()}`)
    }

    return (
        <SharpeningArticleFilter
            categories={categoryList.map((category) => ({ id: String(category.categoryId), label: category.category }))}
            selectedCategoryId={searchParams.get('categoryId')}
            onCategoryChange={handleCategoryChange}
            keyword={keyword}
            onKeywordChange={setKeyword}
            onSearch={handleSearch}
            className='border-b-0'
        />
    )
}

import Link from 'next/link'
import { FileText, PenLine, RotateCcw, SearchX } from 'lucide-react'
import type { FC } from 'react'
import { Button } from '@sharpening/shadcn/components/button'
import { Empty } from '@sharpening/shadcn/components/empty'
import type { ArticleListStatus } from '@features/article-list/article-list.constant'

const NO_POSTS_TITLE = {
    all: '아직 공개된 글이 없습니다',
    public: '아직 공개된 글이 없습니다',
    draft: '저장된 초안이 없습니다',
    hidden: '숨긴 글이 없습니다',
} as const satisfies Record<ArticleListStatus | 'all', string>

const NO_POSTS_DESCRIPTION = '글이 올라오면 이곳에 최신순으로 쌓입니다.'
const NO_MATCH_TITLE = '조건에 맞는 글이 없습니다'
const NO_MATCH_DESCRIPTION = '조건을 하나씩 빼거나 필터를 초기화해 보세요.'
const EMPTY_CLASS = 'flex-1 border-b border-border'

type ArticleListEmptyProps = { kind: 'no-match'; resetHref: string } | { kind: 'no-posts'; status?: ArticleListStatus; canWrite: boolean }

export const ArticleListEmpty: FC<ArticleListEmptyProps> = (props) => {
    if (props.kind === 'no-match') {
        return (
            <Empty
                data-empty='article-list'
                data-kind='no-match'
                icon={<SearchX aria-hidden='true' className='size-6' />}
                title={NO_MATCH_TITLE}
                description={NO_MATCH_DESCRIPTION}
                action={
                    <Button asChild variant='outline' size='sm'>
                        <Link href={props.resetHref} scroll={false}>
                            <RotateCcw aria-hidden='true' />
                            필터 초기화
                        </Link>
                    </Button>
                }
                className={EMPTY_CLASS}
            />
        )
    }

    return (
        <Empty
            data-empty='article-list'
            data-kind='no-posts'
            icon={<FileText aria-hidden='true' className='size-6' />}
            title={NO_POSTS_TITLE[props.status ?? 'all']}
            description={NO_POSTS_DESCRIPTION}
            action={
                props.canWrite ? (
                    <Button asChild variant='outline' size='sm'>
                        <Link href='/write'>
                            <PenLine aria-hidden='true' />첫 글 쓰기
                        </Link>
                    </Button>
                ) : undefined
            }
            className={EMPTY_CLASS}
        />
    )
}

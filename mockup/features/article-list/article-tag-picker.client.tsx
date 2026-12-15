'use client'

import { useState, type FC } from 'react'
import { Check, ChevronsUpDown, Search } from 'lucide-react'
import { Button } from '@sharpening/shadcn/components/button'
import { Input } from '@sharpening/shadcn/components/input'
import { InputGroup, InputGroupAddon } from '@sharpening/shadcn/components/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@sharpening/shadcn/components/popover'
import { cn } from '@sharpening/shadcn/lib/cn'
import { ARTICLE_TAG_FILTER_MAX } from '@features/article-list/article-list.constant'
import type { ArticleFilterOption } from '@features/article-list/article-list-query.type'

const TAG_FILTER_LABEL = '태그 필터'

type ArticleTagPickerProps = {
    tags: readonly ArticleFilterOption[]
    selectedTagIds: readonly number[]
    onChange: (tagIds: number[]) => void
}

export const ArticleTagPicker: FC<ArticleTagPickerProps> = ({ tags, selectedTagIds, onChange }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [tagQuery, setTagQuery] = useState('')

    const normalizedQuery = tagQuery.trim().toLowerCase()
    const filteredTags = tags.filter((tag) => tag.label.toLowerCase().includes(normalizedQuery))
    const selectedCount = selectedTagIds.length
    const isLimitReached = selectedCount >= ARTICLE_TAG_FILTER_MAX

    const handleToggle = (tagId: number) => {
        if (selectedTagIds.includes(tagId)) {
            onChange(selectedTagIds.filter((id) => id !== tagId))
            return
        }

        onChange([...selectedTagIds, tagId])
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    type='button'
                    variant='outline'
                    role='combobox'
                    aria-expanded={isOpen}
                    aria-label={TAG_FILTER_LABEL}
                    data-picker-trigger='article-tags'
                    className='min-w-28 shrink-0 justify-between'>
                    <span className='inline-flex items-center gap-1.5'>
                        태그
                        {selectedCount > 0 ? (
                            <span className='inline-flex h-4 min-w-4 items-center justify-center rounded-[var(--sp-radius-control)] bg-foreground px-1 font-mono text-3xs text-background tabular-nums'>
                                {selectedCount}
                            </span>
                        ) : null}
                    </span>
                    <ChevronsUpDown aria-hidden='true' className='text-muted-foreground' />
                </Button>
            </PopoverTrigger>
            <PopoverContent align='start' data-picker='article-tags' className='flex w-64 flex-col p-0'>
                <div className='border-b border-border p-2'>
                    <InputGroup>
                        <InputGroupAddon>
                            <Search aria-hidden='true' />
                        </InputGroupAddon>
                        <Input
                            value={tagQuery}
                            onChange={(event) => setTagQuery(event.target.value)}
                            placeholder='태그 이름'
                            aria-label='태그 검색'
                        />
                    </InputGroup>
                </div>
                <ul aria-label='태그 목록' className='max-h-64 overflow-y-auto p-1'>
                    {filteredTags.length === 0 ? (
                        <li className='px-2 py-4 text-center text-2xs text-muted-foreground'>일치하는 태그가 없습니다</li>
                    ) : (
                        filteredTags.map((tag) => {
                            const isChecked = selectedTagIds.includes(tag.id)

                            return (
                                <li key={tag.id}>
                                    <button
                                        type='button'
                                        aria-pressed={isChecked}
                                        disabled={!isChecked && isLimitReached}
                                        onClick={() => handleToggle(tag.id)}
                                        className='relative flex h-7 w-full items-center gap-2 rounded-[var(--sp-radius-control)] ps-7 pe-2 text-start text-xs leading-none text-foreground outline-none select-none hover:bg-muted focus-visible:bg-muted disabled:pointer-events-none disabled:opacity-40'>
                                        <span aria-hidden='true' className='absolute inset-s-2 flex size-3.5 items-center justify-center'>
                                            <Check className={cn('size-3', isChecked ? 'opacity-100' : 'opacity-0')} />
                                        </span>
                                        <span className='min-w-0 flex-1 truncate font-mono'>#{tag.label}</span>
                                        <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{tag.count}</span>
                                    </button>
                                </li>
                            )
                        })
                    )}
                </ul>
                <div className='flex h-9 items-stretch justify-between border-t border-border'>
                    <p className='flex items-center px-3 text-2xs text-muted-foreground'>
                        <span className={cn('font-mono tabular-nums', selectedCount > 0 && 'text-foreground')}>{selectedCount}</span>
                        <span>개 선택 · 모두 포함한 글</span>
                    </p>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-sm'
                        disabled={selectedCount === 0}
                        onClick={() => onChange([])}
                        className='border-s border-border px-3 text-muted-foreground hover:text-foreground'>
                        선택 해제
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}

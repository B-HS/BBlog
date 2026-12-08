'use client'

import { useCreateTag, useGetTagList } from '@entities/tag.client'
import { OptionPicker } from '@features/common/option-picker'
import { Badge } from '@sharpening/shadcn/components/badge'
import { FC, useState } from 'react'

type TagSelectProps = {
    selectedTagIds: number[]
    onChange: (tagIds: number[]) => void
}

export const TagSelect: FC<TagSelectProps> = ({ selectedTagIds, onChange }) => {
    const { data: tags } = useGetTagList()
    const createTag = useCreateTag()
    const [open, setOpen] = useState(false)
    const [searchValue, setSearchValue] = useState('')

    const toggleTag = (tagId: number) => {
        if (selectedTagIds.includes(tagId)) {
            onChange(selectedTagIds.filter((id) => id !== tagId))
        } else {
            onChange([...selectedTagIds, tagId])
        }
    }

    const selectedTags = tags?.filter((tag) => selectedTagIds.includes(tag.tagId)) || []

    const handleCreate = async () => {
        createTag.mutate(searchValue, {
            onSuccess: (newTag) => {
                onChange([...selectedTagIds, newTag.tagId])
                setSearchValue('')
            },
        })
    }

    return (
        <OptionPicker
            label='태그'
            placeholder='태그를 선택하세요'
            searchPlaceholder='태그 검색...'
            emptyLabel='태그를 찾을 수 없습니다.'
            options={tags?.map((tag) => ({ value: tag.tagId, label: tag.tag })) ?? []}
            selectedValues={selectedTagIds}
            isOpen={open}
            onOpenChange={setOpen}
            searchValue={searchValue}
            onSearchValueChange={setSearchValue}
            onSelect={toggleTag}
            onCreate={handleCreate}
            isCreating={createTag.isPending}>
            {selectedTags.length > 0 ? (
                <span className='flex flex-wrap gap-1'>
                    {selectedTags.map((tag) => (
                        <Badge key={tag.tagId} variant='secondary'>
                            {tag.tag}
                        </Badge>
                    ))}
                </span>
            ) : null}
        </OptionPicker>
    )
}

'use client'

import { useCreateCategory, useGetCategoryList } from '@entities/category.client'
import { OptionPicker } from '@features/common/option-picker'
import { FC, useState } from 'react'

type CategorySelectProps = {
    value?: number
    onChange: (categoryId: number) => void
}

export const CategorySelect: FC<CategorySelectProps> = ({ value, onChange }) => {
    const { data: categories } = useGetCategoryList()
    const createCategory = useCreateCategory()
    const [open, setOpen] = useState(false)
    const [searchValue, setSearchValue] = useState('')

    const selectedCategory = categories?.find((cat) => cat.categoryId === value)

    const handleSelect = (categoryId: number) => {
        onChange(categoryId)
        setSearchValue('')
        setOpen(false)
    }

    const handleCreate = async () => {
        createCategory.mutate(searchValue, {
            onSuccess: (newCategory) => {
                onChange(newCategory.categoryId)
                setSearchValue('')
                setOpen(false)
            },
        })
    }

    return (
        <OptionPicker
            label='카테고리'
            placeholder='카테고리를 선택하세요'
            searchPlaceholder='카테고리 검색...'
            emptyLabel='카테고리를 찾을 수 없습니다.'
            options={categories?.map((category) => ({ value: category.categoryId, label: category.category })) ?? []}
            selectedValues={value ? [value] : []}
            isOpen={open}
            onOpenChange={setOpen}
            searchValue={searchValue}
            onSearchValueChange={setSearchValue}
            onSelect={handleSelect}
            onCreate={handleCreate}
            isCreating={createCategory.isPending}>
            {selectedCategory ? <span className='truncate leading-normal'>{selectedCategory.category}</span> : null}
        </OptionPicker>
    )
}

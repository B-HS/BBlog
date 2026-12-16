'use client'

import type { FC } from 'react'
import { useController, useFormContext } from 'react-hook-form'
import { Field, FieldError, FieldLabel } from '@sharpening/shadcn/components/field'
import { CreatableCombobox } from '@features/editor/creatable-combobox.client'
import { EDITOR_ELEMENT_ID } from '@features/editor/editor.constant'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorCategoryField: FC = () => {
    const { control } = useFormContext<EditorFormValues>()
    const { field, fieldState } = useController({ control, name: 'categoryId' })
    const { categoryOptions, addCategory } = useEditorSession()

    const selectedCategory = categoryOptions.find((category) => category.categoryId === field.value)

    const handleCreate = async (label: string) => {
        const created = await addCategory(label)
        if (created) field.onChange(created.categoryId)
    }

    return (
        <Field>
            <div className='flex items-center justify-between gap-3'>
                <FieldLabel htmlFor={EDITOR_ELEMENT_ID.CATEGORY} data-invalid={fieldState.invalid}>
                    카테고리
                </FieldLabel>
                <span className='text-2xs text-muted-foreground'>필수</span>
            </div>
            <CreatableCombobox
                id={EDITOR_ELEMENT_ID.CATEGORY}
                triggerRef={field.ref}
                options={categoryOptions.map((category) => ({ value: category.categoryId, label: category.category, count: category.postCount }))}
                selectedValues={field.value === null ? [] : [field.value]}
                triggerLabel={selectedCategory?.category ?? null}
                placeholder='카테고리를 선택하세요'
                searchPlaceholder='카테고리 검색'
                emptyLabel='카테고리를 찾을 수 없습니다'
                ariaLabel='카테고리'
                isInvalid={fieldState.invalid}
                describedBy={fieldState.invalid ? EDITOR_ELEMENT_ID.CATEGORY_ERROR : undefined}
                onSelect={field.onChange}
                onCreate={handleCreate}
            />
            <FieldError id={EDITOR_ELEMENT_ID.CATEGORY_ERROR} errors={[fieldState.error]} />
        </Field>
    )
}

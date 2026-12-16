'use client'

import { X } from 'lucide-react'
import type { FC } from 'react'
import { useController, useFormContext } from 'react-hook-form'
import { Button } from '@sharpening/shadcn/components/button'
import { Field, FieldError, FieldLabel } from '@sharpening/shadcn/components/field'
import { CreatableCombobox } from '@features/editor/creatable-combobox.client'
import { EDITOR_ELEMENT_ID } from '@features/editor/editor.constant'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { useEditorSession } from '@features/editor/use-editor-session'

export const EditorTagField: FC = () => {
    const { control, getValues } = useFormContext<EditorFormValues>()
    const { field, fieldState } = useController({ control, name: 'tagIds' })
    const { tagOptions, addTag } = useEditorSession()

    const selectedTags = field.value.flatMap((tagId) => tagOptions.filter((tag) => tag.tagId === tagId))

    const handleCreate = async (label: string) => {
        const created = await addTag(label)
        if (created) field.onChange([...getValues('tagIds'), created.tagId])
    }

    const toggleTag = (tagId: number) =>
        field.onChange(field.value.includes(tagId) ? field.value.filter((selectedId) => selectedId !== tagId) : [...field.value, tagId])

    return (
        <Field>
            <div className='flex items-center justify-between gap-3'>
                <FieldLabel htmlFor={EDITOR_ELEMENT_ID.TAGS}>태그</FieldLabel>
                <span className='text-2xs text-muted-foreground'>
                    <span className='font-mono tabular-nums'>{selectedTags.length}</span>개 선택
                </span>
            </div>
            <CreatableCombobox
                id={EDITOR_ELEMENT_ID.TAGS}
                triggerRef={field.ref}
                isMultiple
                options={tagOptions.map((tag) => ({ value: tag.tagId, label: tag.tag, count: tag.postCount }))}
                selectedValues={field.value}
                triggerLabel={null}
                placeholder='태그를 고르거나 추가하세요'
                searchPlaceholder='태그 검색'
                emptyLabel='태그를 찾을 수 없습니다'
                ariaLabel='태그'
                isInvalid={fieldState.invalid}
                describedBy={fieldState.invalid ? EDITOR_ELEMENT_ID.TAGS_ERROR : undefined}
                onSelect={toggleTag}
                onCreate={handleCreate}
            />
            {selectedTags.length > 0 && (
                <ul aria-label='선택한 태그' className='flex flex-wrap gap-1.5 pointer-coarse:gap-y-5'>
                    {selectedTags.map((tag) => (
                        <li key={tag.tagId} className='flex'>
                            <Button
                                type='button'
                                variant='outline'
                                size='xs'
                                aria-label={`태그 ${tag.tag} 빼기`}
                                onClick={() => toggleTag(tag.tagId)}
                                className='font-mono'>
                                #{tag.tag}
                                <X aria-hidden='true' className='text-muted-foreground' />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
            <FieldError id={EDITOR_ELEMENT_ID.TAGS_ERROR} errors={[fieldState.error]} />
        </Field>
    )
}

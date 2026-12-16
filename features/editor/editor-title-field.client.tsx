'use client'

import type { FC, KeyboardEvent } from 'react'
import { useFormContext, useFormState, useWatch } from 'react-hook-form'
import { Field, FieldError, FieldLabel } from '@sharpening/shadcn/components/field'
import { Input } from '@sharpening/shadcn/components/input'
import { cn } from '@sharpening/shadcn/lib/cn'
import { EDITOR_ELEMENT_ID, TITLE_MAX_LENGTH } from '@features/editor/editor.constant'
import type { EditorFormValues } from '@features/editor/editor-form.schema'
import { useEditorSession } from '@features/editor/use-editor-session'

const TITLE_PLACEHOLDER = '제목을 입력해주세요'

export const EditorTitleField: FC = () => {
    const { register, control, formState } = useFormContext<EditorFormValues>()
    const title = useWatch({ control, name: 'title' })
    const { errors } = useFormState({ control, name: 'title' })
    const { bodyEditorRef } = useEditorSession()

    const titleLength = title.length
    const isOverLimit = titleLength > TITLE_MAX_LENGTH

    const handleTitleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return

        event.preventDefault()
        bodyEditorRef.current?.focus()
    }

    return (
        <Field className='gap-2'>
            <div className='flex items-center justify-between gap-3'>
                <FieldLabel htmlFor={EDITOR_ELEMENT_ID.TITLE} data-invalid={Boolean(errors.title)}>
                    제목
                </FieldLabel>
                <span className='text-2xs text-muted-foreground'>
                    <span className={cn('font-mono tabular-nums', titleLength > 0 && 'text-foreground', isOverLimit && 'text-destructive')}>
                        {titleLength}
                    </span>
                    <span className='font-mono tabular-nums'> / {TITLE_MAX_LENGTH}</span>
                </span>
            </div>
            <Input
                id={EDITOR_ELEMENT_ID.TITLE}
                placeholder={TITLE_PLACEHOLDER}
                autoComplete='off'
                defaultValue={formState.defaultValues?.title}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? EDITOR_ELEMENT_ID.TITLE_ERROR : undefined}
                className='h-9 text-sm'
                onKeyDown={handleTitleKeyDown}
                {...register('title')}
            />
            <FieldError id={EDITOR_ELEMENT_ID.TITLE_ERROR} errors={[errors.title]} />
        </Field>
    )
}

'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import type { FC } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { Button } from '@sharpening/shadcn/components/button'
import { Checkbox } from '@sharpening/shadcn/components/checkbox'
import { FieldError } from '@sharpening/shadcn/components/field'
import { Spinner } from '@sharpening/shadcn/components/spinner'
import { Textarea } from '@sharpening/shadcn/components/textarea'
import { cn } from '@sharpening/shadcn/lib/cn'
import { commentFormSchema } from '@features/comment/comment-form-schema'
import { COMMENT_MAX_LENGTH } from '@features/comment/comment.constant'

type CommentFormValues = z.infer<typeof commentFormSchema>

type CommentFormProps = {
    idPrefix: string
    defaultValues?: CommentFormValues
    submitLabel: string
    rows?: number
    onSubmit: (values: CommentFormValues) => Promise<boolean>
    onCancel?: () => void
    className?: string
}

const EMPTY_VALUES = { comment: '', isHide: false } satisfies CommentFormValues
const DEFAULT_ROWS = 4

export const CommentForm: FC<CommentFormProps> = ({
    idPrefix,
    defaultValues = EMPTY_VALUES,
    submitLabel,
    rows = DEFAULT_ROWS,
    onSubmit,
    onCancel,
    className,
}) => {
    const { control, handleSubmit, reset, formState } = useForm<CommentFormValues>({
        resolver: zodResolver(commentFormSchema),
        defaultValues,
    })
    const comment = useWatch({ control, name: 'comment' })
    const textareaId = `${idPrefix}-body`
    const errorId = `${idPrefix}-error`
    const hasError = Boolean(formState.errors.comment)

    const handleValidSubmit = handleSubmit(async (values) => {
        const isSaved = await onSubmit({ comment: values.comment.trim(), isHide: values.isHide })
        if (isSaved && !onCancel) reset(EMPTY_VALUES)
    })

    return (
        <form data-slot='comment-form' noValidate onSubmit={handleValidSubmit} className={cn('flex min-w-0 flex-col gap-2.5', className)}>
            <label htmlFor={textareaId} className='sr-only'>
                댓글
            </label>
            <Controller
                control={control}
                name='comment'
                render={({ field }) => (
                    <Textarea
                        id={textareaId}
                        rows={rows}
                        maxLength={COMMENT_MAX_LENGTH}
                        placeholder='댓글을 입력하세요'
                        readOnly={formState.isSubmitting}
                        aria-invalid={hasError}
                        aria-describedby={hasError ? errorId : undefined}
                        className='min-h-24 resize-none bg-card text-xs leading-relaxed'
                        {...field}
                    />
                )}
            />
            <FieldError id={errorId} errors={[formState.errors.comment]} />
            <div className='flex min-w-0 items-center gap-3'>
                <Controller
                    control={control}
                    name='isHide'
                    render={({ field }) => (
                        <label className='inline-flex min-w-0 cursor-pointer items-center gap-2 text-xs leading-none text-muted-foreground [&_svg]:block [&_svg]:shrink-0'>
                            <Checkbox
                                checked={field.value}
                                onCheckedChange={(checked) => field.onChange(checked === true)}
                                disabled={formState.isSubmitting}
                            />
                            <Lock aria-hidden='true' className='size-3' />
                            <span className='truncate leading-normal'>비밀 댓글</span>
                        </label>
                    )}
                />
                <span className='ms-auto shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>
                    <span className={cn(comment.length > 0 && 'text-foreground')}>{comment.length}</span> / {COMMENT_MAX_LENGTH}
                </span>
                {onCancel ? (
                    <Button type='button' variant='ghost' size='sm' disabled={formState.isSubmitting} onClick={onCancel}>
                        취소
                    </Button>
                ) : null}
                <Button type='submit' size='sm' disabled={formState.isSubmitting || comment.trim().length === 0}>
                    {formState.isSubmitting ? <Spinner label={`${submitLabel} 중`} className='size-3.5 text-current' /> : null}
                    {submitLabel}
                </Button>
            </div>
        </form>
    )
}

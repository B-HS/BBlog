'use client'

import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2, Undo2 } from 'lucide-react'
import type { FC } from 'react'
import { useController, type Control } from 'react-hook-form'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import { Input } from '@sharpening/shadcn/components/input'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { SiteLinkSection } from '@entities/site-link.schema'
import { SiteLinkIconSelect } from '@features/site-settings/site-link-icon-select.client'
import type { SiteSettingsFormValues } from '@features/site-settings/site-settings-form.schema'
import { SITE_TRACK } from '@lib/layout/site-track.constant'

type SiteLinkRowEditorProps = {
    control: Control<SiteSettingsFormValues>
    section: SiteLinkSection
    sectionTitle: string
    index: number
    isFirst: boolean
    isLast: boolean
    onMove: (to: number) => void
}

const ORDER_BUTTON_CLASS = 'text-muted-foreground hover:text-foreground'
const CELL_BUTTON_CLASS = 'w-full text-muted-foreground hover:text-foreground'

export const SiteLinkRowEditor: FC<SiteLinkRowEditorProps> = ({ control, section, sectionTitle, index, isFirst, isLast, onMove }) => {
    const label = useController({ control, name: `${section}.${index}.label` })
    const href = useController({ control, name: `${section}.${index}.href` })
    const icon = useController({ control, name: `${section}.${index}.icon` })
    const hide = useController({ control, name: `${section}.${index}.isHide` })
    const removal = useController({ control, name: `${section}.${index}.isRemoved` })

    const isRemoved = removal.field.value
    const isHidden = hide.field.value
    const rowName = `${sectionTitle} ${index + 1}번`
    const labelErrorId = `site-link-${section}-${index}-label-error`
    const hrefErrorId = `site-link-${section}-${index}-href-error`
    const labelError = label.fieldState.error?.message
    const hrefError = href.fieldState.error?.message

    return (
        <li
            data-slot='site-link-row'
            data-removed={isRemoved || undefined}
            data-hidden={isHidden || undefined}
            className='flex border-b border-border bg-card'>
            <div className='flex min-w-0 flex-1 flex-col md:flex-row'>
                <div className='flex min-w-0 md:shrink-0'>
                    <div className={cn('flex shrink-0 items-center gap-1 border-e border-border px-2 py-1.5', SITE_TRACK.RAIL)}>
                        <Button
                            type='button'
                            variant='ghost'
                            size='icon-xs'
                            aria-label={`${rowName} 위로`}
                            disabled={isFirst}
                            onClick={() => onMove(index - 1)}
                            className={ORDER_BUTTON_CLASS}>
                            <ArrowUp aria-hidden='true' />
                        </Button>
                        <Button
                            type='button'
                            variant='ghost'
                            size='icon-xs'
                            aria-label={`${rowName} 아래로`}
                            disabled={isLast}
                            onClick={() => onMove(index + 1)}
                            className={ORDER_BUTTON_CLASS}>
                            <ArrowDown aria-hidden='true' />
                        </Button>
                        {isRemoved ? (
                            <Badge data-slot='site-link-removed-badge' variant='destructive' className='ms-1 shrink-0'>
                                삭제 예정
                            </Badge>
                        ) : (
                            <SiteLinkIconSelect
                                value={icon.field.value}
                                label={`${rowName} 아이콘`}
                                isDisabled={false}
                                onChange={icon.field.onChange}
                            />
                        )}
                    </div>
                    <div className='flex min-w-0 flex-1 flex-col gap-1 px-2 py-1.5 md:w-bar-cell md:flex-none'>
                        <Input
                            ref={label.field.ref}
                            name={label.field.name}
                            value={label.field.value}
                            onChange={label.field.onChange}
                            onBlur={label.field.onBlur}
                            disabled={isRemoved}
                            placeholder='이름'
                            aria-label={`${rowName} 이름`}
                            aria-invalid={labelError ? true : undefined}
                            aria-describedby={labelError ? labelErrorId : undefined}
                            className={cn(isRemoved && 'line-through', isHidden && 'text-muted-foreground')}
                        />
                        {labelError ? (
                            <p id={labelErrorId} className='text-2xs leading-normal text-destructive'>
                                {labelError}
                            </p>
                        ) : null}
                    </div>
                </div>
                <div className='flex min-w-0 flex-1 flex-col gap-1 border-t border-border px-2 py-1.5 md:border-t-0'>
                    <Input
                        ref={href.field.ref}
                        name={href.field.name}
                        value={href.field.value}
                        onChange={href.field.onChange}
                        onBlur={href.field.onBlur}
                        disabled={isRemoved}
                        type='url'
                        inputMode='url'
                        spellCheck={false}
                        placeholder='https://'
                        aria-label={`${rowName} 주소`}
                        aria-invalid={hrefError ? true : undefined}
                        aria-describedby={hrefError ? hrefErrorId : undefined}
                        className={cn('font-mono', isRemoved && 'line-through', isHidden && 'text-muted-foreground')}
                    />
                    {hrefError ? (
                        <p id={hrefErrorId} className='text-2xs leading-normal text-destructive'>
                            {hrefError}
                        </p>
                    ) : null}
                </div>
            </div>
            <div className={cn('flex shrink-0 items-stretch border-s border-border', SITE_TRACK.ICON)}>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-icon'
                    aria-label={isHidden ? `${rowName} 보이기` : `${rowName} 숨기기`}
                    aria-pressed={isHidden}
                    disabled={isRemoved}
                    onClick={() => hide.field.onChange(!isHidden)}
                    className={CELL_BUTTON_CLASS}>
                    {isHidden ? <EyeOff aria-hidden='true' /> : <Eye aria-hidden='true' />}
                </Button>
            </div>
            <div className={cn('flex shrink-0 items-stretch border-s border-border', SITE_TRACK.TEXT)}>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-sm'
                    aria-label={isRemoved ? `${rowName} 삭제 되돌리기` : `${rowName} 삭제`}
                    onClick={() => removal.field.onChange(!isRemoved)}
                    className={cn(CELL_BUTTON_CLASS, !isRemoved && 'hover:text-destructive')}>
                    {isRemoved ? <Undo2 aria-hidden='true' /> : <Trash2 aria-hidden='true' />}
                    <span className='hidden sm:inline'>{isRemoved ? '되돌리기' : '삭제'}</span>
                </Button>
            </div>
        </li>
    )
}

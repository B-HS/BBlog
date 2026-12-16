'use client'

import { Plus } from 'lucide-react'
import type { FC } from 'react'
import { useFieldArray, useFormState, useWatch, type Control } from 'react-hook-form'
import { Button } from '@sharpening/shadcn/components/button'
import { cn } from '@sharpening/shadcn/lib/cn'
import { FALLBACK_SITE_LINK_ICON, SITE_LINK_LIMIT, type SiteLinkSection } from '@entities/site-link.schema'
import { SiteLinkRowEditor } from '@features/site-settings/site-link-row-editor.client'
import type { SiteSettingsFormValues } from '@features/site-settings/site-settings-form.schema'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { SectionBar } from '@widgets/section-bar/section-bar'

type SiteLinkSectionEditorProps = {
    control: Control<SiteSettingsFormValues>
    section: SiteLinkSection
    eyebrow: string
    title: string
}

export const SiteLinkSectionEditor: FC<SiteLinkSectionEditorProps> = ({ control, section, eyebrow, title }) => {
    const { fields, append, move } = useFieldArray({ control, name: section })
    const rows = useWatch({ control, name: section })
    const { errors } = useFormState({ control, name: section })

    const activeCount = rows.filter((row) => !row.isRemoved).length
    const isFull = activeCount >= SITE_LINK_LIMIT.PER_SECTION
    const sectionError = errors[section]?.root?.message ?? errors[section]?.message
    const titleId = `site-settings-${section}`

    return (
        <section data-slot='site-link-section' data-section={section} aria-labelledby={titleId} className='flex flex-col'>
            <SectionBar
                eyebrow={eyebrow}
                title={title}
                titleId={titleId}
                count={activeCount}
                countUnit='개'
                end={
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-sm'
                        aria-label={`${title} 링크 추가`}
                        disabled={isFull}
                        onClick={() => append({ linkId: null, label: '', href: '', icon: FALLBACK_SITE_LINK_ICON, isHide: false, isRemoved: false })}
                        className={cn('border-s border-border px-1.5 text-muted-foreground hover:text-foreground', SITE_TRACK.LINK)}>
                        <Plus aria-hidden='true' className='size-3' />
                        <span className='min-w-0 truncate'>추가</span>
                    </Button>
                }
            />
            {sectionError ? (
                <p
                    data-section-error
                    tabIndex={-1}
                    role='alert'
                    className='border-b border-border bg-card px-3.5 py-2 text-2xs leading-normal text-destructive outline-none'>
                    {sectionError}
                </p>
            ) : null}
            {fields.length > 0 ? (
                <ul aria-label={`${title} 링크`} className='flex flex-col'>
                    {fields.map((field, index) => (
                        <SiteLinkRowEditor
                            key={field.id}
                            control={control}
                            section={section}
                            sectionTitle={title}
                            index={index}
                            isFirst={index === 0}
                            isLast={index === fields.length - 1}
                            onMove={(to) => move(index, to)}
                        />
                    ))}
                </ul>
            ) : (
                <p className='border-b border-border bg-card px-3.5 py-3 text-2xs leading-normal text-muted-foreground'>
                    링크가 없습니다. 추가를 눌러 새 링크를 만드세요.
                </p>
            )}
        </section>
    )
}

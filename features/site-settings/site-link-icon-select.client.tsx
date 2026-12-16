'use client'

import type { FC } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@sharpening/shadcn/components/select'
import { SITE_LINK_ICON_COMPONENT } from '@entities/site-link-icon.constant'
import { SITE_LINK_ICONS, siteLinkIconSchema, type SiteLinkIcon } from '@entities/site-link.schema'

type SiteLinkIconSelectProps = {
    value: SiteLinkIcon
    label: string
    isDisabled: boolean
    onChange: (icon: SiteLinkIcon) => void
}

export const SiteLinkIconSelect: FC<SiteLinkIconSelectProps> = ({ value, label, isDisabled, onChange }) => (
    <Select
        value={value}
        disabled={isDisabled}
        onValueChange={(next) => {
            const parsed = siteLinkIconSchema.safeParse(next)
            if (parsed.success) onChange(parsed.data)
        }}>
        <SelectTrigger aria-label={label} className='min-w-0 flex-1 overflow-hidden [&>span]:min-w-0'>
            <SelectValue />
        </SelectTrigger>
        <SelectContent className='shadow-none'>
            {SITE_LINK_ICONS.map((icon) => {
                const Icon = SITE_LINK_ICON_COMPONENT[icon]

                return (
                    <SelectItem key={icon} value={icon}>
                        <span className='flex min-w-0 items-center gap-2'>
                            <Icon aria-hidden='true' className='size-3.5 shrink-0 text-muted-foreground' />
                            <span className='truncate font-mono text-2xs max-md:in-data-[slot=select-trigger]:hidden'>{icon}</span>
                        </span>
                    </SelectItem>
                )
            })}
        </SelectContent>
    </Select>
)

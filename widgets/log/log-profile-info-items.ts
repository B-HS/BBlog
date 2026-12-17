import type { LucideIcon } from 'lucide-react'
import { LOG_INFO_ICON } from '@entities/owner.constant'
import type { SiteSettings } from '@entities/site-settings'

export type LogProfileInfoItem = { id: string; label: string; value: string; href?: string; isMono?: boolean; Icon: LucideIcon }

const DATE_SEPARATOR_PATTERN = /-/g

export const buildLogProfileInfoItems = ({ profile, githubHref }: Pick<SiteSettings, 'profile' | 'githubHref'>): LogProfileInfoItem[] => [
    { id: 'role', label: '직함', value: profile.roleLabel, Icon: LOG_INFO_ICON.role },
    ...(profile.startedOn
        ? [{ id: 'started', label: '시작', value: profile.startedOn.replace(DATE_SEPARATOR_PATTERN, '.'), isMono: true, Icon: LOG_INFO_ICON.started }]
        : []),
    ...(githubHref ? [{ id: 'github', label: 'GitHub', value: githubHref, href: githubHref, Icon: LOG_INFO_ICON.github }] : []),
    ...(profile.location ? [{ id: 'location', label: '위치', value: profile.location, Icon: LOG_INFO_ICON.location }] : []),
]

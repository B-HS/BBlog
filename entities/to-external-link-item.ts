import type { ExternalLinkItem } from '@entities/owner.type'
import { SITE_LINK_ICON_COMPONENT } from '@entities/site-link-icon.constant'
import { MAILTO_PROTOCOL, type SiteLink } from '@entities/site-link.schema'

export const toExternalLinkItem = (link: SiteLink): ExternalLinkItem => ({
    id: link.slug,
    label: link.label,
    href: link.href,
    icon: SITE_LINK_ICON_COMPONENT[link.icon],
    isExternal: !link.href.startsWith(MAILTO_PROTOCOL),
})

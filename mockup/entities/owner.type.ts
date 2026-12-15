import type { LucideIcon } from 'lucide-react'

export type ExternalLinkItem = { id: string; label: string; href: string; icon: LucideIcon; isExternal: boolean }

export type BlogOwner = {
    userId: string
    name: string
    handle: string
    roleLabel: string
    bio: string
    avatarSrc: string
    links: ExternalLinkItem[]
}

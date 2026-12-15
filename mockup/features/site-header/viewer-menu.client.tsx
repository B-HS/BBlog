'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Check, ChevronDown, EyeOff, FilePenLine, LogOut } from 'lucide-react'
import type { FC } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@sharpening/shadcn/components/avatar'
import { Badge } from '@sharpening/shadcn/components/badge'
import { Button } from '@sharpening/shadcn/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@sharpening/shadcn/components/dropdown-menu'
import { cn } from '@sharpening/shadcn/lib/cn'
import type { getAdminPostCounts } from '@entities/home.mock'
import type { SessionUser } from '@entities/session.type'
import { HEADER_CELL_STATE_CLASS } from '@features/site-header/header-cell-state-class.constant'
import { removeMockQuery } from '@features/site-header/remove-mock-query'
import { CountText } from '@features/state/count-text'
import { SITE_TRACK } from '@lib/layout/site-track.constant'
import { MOCK_QUERY_KEY, type MockViewer } from '@lib/mock/variant.constant'

const ARTICLE_PATH = '/article'
const HOME_PATH = '/'
const STATUS_QUERY_KEY = 'status'
const EDITOR_PATH_PATTERN = /^\/(write|edit\/)/
const INITIALS_MAX_LENGTH = 2
const LOGGED_OUT_VIEWER = 'guest' satisfies MockViewer

const ADMIN_STATUS_LINKS = [
    { status: 'draft', label: '초안', Icon: FilePenLine, countKey: 'draftCount' },
    { status: 'hidden', label: '숨김 글', Icon: EyeOff, countKey: 'hiddenCount' },
] as const

type ViewerMenuProps = {
    user: SessionUser
    adminPostCounts?: Awaited<ReturnType<typeof getAdminPostCounts>>
}

const readInitials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, INITIALS_MAX_LENGTH)

export const ViewerMenu: FC<ViewerMenuProps> = ({ user, adminPostCounts }) => {
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const isAdmin = user.role === 'admin'
    const initials = readInitials(user.name)
    const currentStatus = pathname === ARTICLE_PATH ? searchParams.get(STATUS_QUERY_KEY) : null
    const isEditorPage = EDITOR_PATH_PATTERN.test(pathname)
    const logoutQuery = isEditorPage ? new URLSearchParams() : removeMockQuery(searchParams)
    logoutQuery.set(MOCK_QUERY_KEY.VIEWER, LOGGED_OUT_VIEWER)
    const logoutHref = `${isEditorPage ? HOME_PATH : pathname}?${logoutQuery}`

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-icon'
                    aria-label={`계정 메뉴, ${user.name}`}
                    className={cn(SITE_TRACK.TEXT, 'group/viewer border-s border-border', HEADER_CELL_STATE_CLASS.IDLE)}>
                    <Avatar className='size-6'>
                        {user.image ? <AvatarImage src={user.image} alt='' /> : null}
                        <AvatarFallback className='text-3xs'>{initials}</AvatarFallback>
                    </Avatar>
                    <span aria-hidden='true' className='hidden sm:flex'>
                        <ChevronDown className='size-3 transition-transform duration-180 group-data-[state=open]/viewer:rotate-180' />
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-64'>
                <div className='flex items-center gap-2.5 px-2 py-2'>
                    <Avatar className='size-8'>
                        {user.image ? <AvatarImage src={user.image} alt='' /> : null}
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-1 flex-col gap-1'>
                        <p className='flex min-w-0 items-center gap-1.5'>
                            <span className='truncate text-xs leading-normal font-medium text-foreground'>{user.name}</span>
                            {isAdmin ? (
                                <Badge variant='outline' className='font-mono'>
                                    ADMIN
                                </Badge>
                            ) : null}
                        </p>
                        <p className='truncate text-2xs leading-normal text-muted-foreground'>{user.email}</p>
                    </div>
                </div>
                <DropdownMenuSeparator />
                {isAdmin && adminPostCounts ? (
                    <>
                        <DropdownMenuGroup>
                            {ADMIN_STATUS_LINKS.map(({ status, label, Icon, countKey }) => {
                                const isCurrent = currentStatus === status

                                return (
                                    <DropdownMenuItem key={status} asChild>
                                        <Link href={`${ARTICLE_PATH}?${STATUS_QUERY_KEY}=${status}`} aria-current={isCurrent ? 'page' : undefined}>
                                            <Icon aria-hidden='true' className='text-muted-foreground' />
                                            <span>{label}</span>
                                            <CountText value={adminPostCounts[countKey]} unit='편' className='ms-auto' />
                                            <Check aria-hidden='true' className={cn(!isCurrent && 'invisible')} />
                                        </Link>
                                    </DropdownMenuItem>
                                )
                            })}
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                    </>
                ) : null}
                <DropdownMenuItem asChild>
                    <a href={logoutHref}>
                        <LogOut aria-hidden='true' className='text-muted-foreground' />
                        로그아웃
                    </a>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
